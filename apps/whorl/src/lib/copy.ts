// Every word and every picture on the page. Otis, his wall and everybody on it are invented.

export type Link = { label: string; to: "/" | "/wall/"; hash?: string };

export const NAV: (Link & { img: string; alt: string })[] = [
  { label: "Home", to: "/", img: "worn-works", alt: "Otis in his season kit in front of a green wall" },
  { label: "On the wall", to: "/wall/", img: "start", alt: "Otis on the start line on top of a stone wall" },
  {
    label: "Twelve coats",
    to: "/",
    hash: "coats",
    img: "worn-rain",
    alt: "Otis in a blue helmet painted with rain",
  },
  { label: "On the patio", to: "/", hash: "patio", img: "leaf", alt: "Otis, undressed, on a lettuce leaf" },
];

export const MESSAGE = {
  soft: "Nobody saw me leave",
  loud: "I was there by breakfast",
};

/** `soft` words are set in the serif. */
export type Words = (string | { soft: string })[];

export const CREED: Words = [
  "The wall is ",
  { soft: "two metres" },
  " long. He has ",
  { soft: "one foot" },
  ", no brakes and all night. Bring a ",
  { soft: "chair" },
  ".",
];

export type Shot = {
  img: string;
  alt: string;
  caption: string;
  size: [number, number];
  /** Place in the sideways row: left, top and width, in hundredths of the window. */
  at: [number, number, number];
  duo?: true;
};

export const SHOTS: Shot[] = [
  {
    img: "start",
    alt: "Otis in pink, green and cream on top of a stone wall, garden behind",
    caption: "Start line, May",
    size: [900, 1100],
    at: [22, 18, 17],
  },
  {
    img: "egg-cup",
    alt: "Otis on an upturned flowerpot beside a golden egg cup",
    caption: "Pot of the month, June",
    size: [1000, 1000],
    at: [41, 41, 15],
    duo: true,
  },
  {
    img: "visor",
    alt: "Otis's dark visor and pink goggles, lit from behind at night",
    caption: "Under the porch light",
    size: [1400, 1260],
    at: [62, 20, 41],
  },
  {
    img: "trail",
    alt: "Seen from above: Otis at the end of a long silver trail",
    caption: "Most of a Tuesday",
    size: [1000, 1100],
    at: [111, 9, 14],
    duo: true,
  },
  {
    img: "leaf",
    alt: "Otis on a lettuce leaf, looking down at it",
    caption: "Carbohydrates, July",
    size: [900, 1100],
    at: [121, 32, 18],
  },
  {
    img: "eye",
    alt: "Otis's two eyes from close by, one of them on you",
    caption: "Asked about the robin",
    size: [900, 900],
    at: [147, 42, 13.5],
  },
  {
    img: "worn-rain",
    alt: "Otis in a helmet painted with rain",
    caption: "First proper downpour",
    size: [720, 720],
    at: [161, 10, 13],
    duo: true,
  },
  {
    img: "rest",
    alt: "Otis's shell alone on moss at night, shut",
    caption: "Not at home, August",
    size: [1000, 1000],
    at: [184, 9, 37],
  },
  {
    img: "worn-flagged",
    alt: "Otis in a chequered helmet",
    caption: "Practice, dry",
    size: [720, 720],
    at: [231, 12, 13],
  },
  {
    img: "worn-cabbage",
    alt: "Otis in a helmet painted like a cabbage leaf",
    caption: "Hiding from pigeons",
    size: [720, 720],
    at: [226, 37, 17],
    duo: true,
  },
];

export type Quote = { words: Words; at: [number, number, number] };
export const QUOTES: Quote[] = [
  {
    words: ["I do not warm up. I am ", { soft: "wet" }, ", or I am ", { soft: "asleep" }, "."],
    at: [62, 9, 19],
  },
  {
    words: [
      "My mother set off along this wall in the year I hatched. We are ",
      { soft: "hoping" },
      " to hear from her.",
    ],
    at: [184, 50, 30],
  },
];

export const SIDES = {
  on: { soft: "On", loud: "the wall", text: "Times, places and the seven nights that went to plan." },
  off: { soft: "Off", loud: "the wall", text: "Lettuce, mostly. Pictures from the patio." },
};

export const COATS: { name: string; img: string; label: string; year: string; alt: string }[] = [
  {
    name: "Season kit",
    img: "works",
    label: "Season",
    year: "2026",
    alt: "pink with cream and green ribbons",
  },
  { name: "Picnic", img: "gingham", label: "Picnic", year: "2026", alt: "red and white gingham" },
  { name: "Wasp", img: "wasp", label: "Wasp", year: "2025", alt: "yellow and black stripes" },
  { name: "Bathroom", img: "bathroom", label: "Bathroom", year: "2025", alt: "small mint green tiles" },
  {
    name: "Beach hut",
    img: "beach",
    label: "Beach hut",
    year: "2025",
    alt: "blue, white and orange lines along the coil",
  },
  { name: "Downpour", img: "rain", label: "Downpour", year: "2024", alt: "dark blue with streaks of rain" },
  {
    name: "Aunt's hall",
    img: "wallpaper",
    label: "Aunt’s hall",
    year: "2024",
    alt: "cream with orange and purple flowers",
  },
  {
    name: "Last lap",
    img: "flagged",
    label: "Last lap",
    year: "2024",
    alt: "black and white squares with a red keel",
  },
  { name: "Cabbage", img: "cabbage", label: "Cabbage", year: "2023", alt: "green with pale veins" },
  {
    name: "Liquorice",
    img: "liquorice",
    label: "Liquorice",
    year: "2023",
    alt: "black, white and pink winding inwards",
  },
  { name: "Moon", img: "moon", label: "Moon", year: "2022", alt: "grey with craters" },
  { name: "Doorknob", img: "brass", label: "Doorknob", year: "2021", alt: "polished brass" },
];

export const FRIENDS = [
  "Kettle Street Bricks",
  "Loam & Daughters",
  "Second Lettuce",
  "The Damp Course",
  "Drainpipe FM",
  "Old Pot",
  "Mrs Abbott at No. 9",
  "Gutter & Sons",
];

export const FAN: { img: string; alt: string }[] = [
  { img: "worn-liquorice", alt: "Otis in a black, white and pink helmet" },
  { img: "eye", alt: "Otis's eyes from close by" },
  { img: "worn-beach", alt: "Otis in a striped helmet in front of a blue wall" },
  { img: "leaf", alt: "Otis on a lettuce leaf" },
  { img: "worn-wasp", alt: "Otis in yellow and black" },
  { img: "rest", alt: "Otis's shell, shut, at night" },
  { img: "worn-brass", alt: "Otis with a brass shell" },
];

export const NUMBERS: { value: string; unit?: string; label: string }[] = [
  { value: "7", label: "Nights won" },
  { value: "31", label: "Nights finished" },
  { value: "4:51", label: "Best time, in minutes" },
  { value: "1", label: "Feet" },
];

export const SEASONS: [string, string, string][] = [
  ["2026", "1st", "9"],
  ["2025", "2nd", "8"],
  ["2024", "2nd", "7"],
  ["2023", "5th", "5"],
  ["2022", "asleep", "0"],
  ["2021", "9th", "2"],
];

export const NIGHTS: { wall: string; night: string; time: string; weather: string; img: string }[] = [
  { wall: "Kettle Street", night: "9 May 26", time: "4:51", weather: "Drizzle", img: "worn-works" },
  { wall: "The Allotments", night: "30 May 26", time: "5:02", weather: "Fog", img: "worn-gingham" },
  { wall: "Behind the Chapel", night: "13 Jun 26", time: "5:17", weather: "Dew", img: "worn-flagged" },
  { wall: "Number 9, North", night: "4 Oct 25", time: "5:20", weather: "Downpour", img: "worn-rain" },
  { wall: "The Bowling Green", night: "20 Sep 25", time: "5:44", weather: "Sprinkler", img: "worn-bathroom" },
  { wall: "Station Steps", night: "7 Sep 24", time: "6:08", weather: "Drizzle", img: "worn-wallpaper" },
  { wall: "Abbott’s Rockery", night: "1 Oct 23", time: "9:30", weather: "Dry, heroic", img: "worn-cabbage" },
];
