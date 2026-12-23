import type { PictureName } from "./pictures";

// The keeper's notes. `kind` is the tab they stand under; the ones on the building read in the dark.

export type Block =
  | { text: string }
  | { quote: string }
  | { list: string[]; title: string }
  | { picture: PictureName; alt: string };
export type Note = {
  slug: string;
  kind: "notes" | "building";
  date: string;
  title: string;
  lead: string;
  picture: PictureName;
  alt: string;
  body: Block[];
};

export const KINDS = { notes: "Notes", building: "The building" } as const;

export const NOTES: Note[] = [
  {
    slug: "the-one-who-stopped",
    kind: "notes",
    date: "19/11",
    title: "The one who stopped",
    lead: "On Tuesday the fourth sheep got to the stile and did not jump. She said she wanted to see what would happen.",
    picture: "stones",
    alt: "Standing stones on the hill with sheep between them",
    body: [
      {
        text: "What happened was nothing, for a while. A man in a second-floor flat waited for methera. He had got as far as tethera without trouble, and he lay there with the number ready.",
      },
      {
        text: "The flock behind her closed up. Somebody trod on somebody. The sheep looked over the wall at the dark, which was the ordinary dark, and then she sat down on the step.",
      },
      {
        quote:
          "“I have been fourth for eleven years. I wanted to know if he would notice me or only the gap.”",
      },
      {
        text: "He noticed. He lay and wondered about her: where she had got to, whether she was hurt, whether sheep ever think better of it. He made up a hill for her to be on. He was asleep before he had finished the gate.",
      },
      {
        text: "We have talked about it at breakfast. Nobody wants it to become a rule. But the fourth place is now left open on Tuesdays, and whoever has it may do as she likes.",
      },
      { quote: "“Most people do not need more sheep. They need one to worry about, a little.”" },
      { text: "She has asked for the room with the window seat until Friday." },
    ],
  },
  {
    slug: "how-to-count-to-three",
    kind: "notes",
    date: "02/11",
    title: "How to count to three",
    lead: "Yan, tan, tethera. The old numbers were made for a person walking and a flock that would not stand still.",
    picture: "felt",
    alt: "The mark of the lodge, three strokes and one across, stitched on heather cloth",
    body: [
      {
        text: "They go up to twenty and then you put a pebble in your pocket and begin again. Nobody ever needed a bigger number than the hill.",
      },
      { quote: "“Say them with your feet, not with your head.”" },
      {
        text: "The words lean on each other: tethera and methera, lethera, hovera, dovera. You can lose your place in them and still be moving, which is the whole use of them at night.",
      },
    ],
  },
  {
    slug: "eight-stones",
    kind: "notes",
    date: "14/10",
    title: "Eight stones, some evenings",
    lead: "There are seven standing stones above the pond. We have the survey. We also have the evenings on which there were eight.",
    picture: "pond",
    alt: "The round pond in the yard, the lit windows lying in it",
    body: [
      {
        text: "The keeper went up with chalk and wrote a number on each. In the morning the numbers were there, one to seven, and one of the stones had moved off to eat.",
      },
      { quote: "“It was foggy. She was standing very well.”" },
    ],
  },
  {
    slug: "the-roof-in-november",
    kind: "building",
    date: "30/11",
    title: "The roof in November",
    lead: "The last of the turf went up this week, and with it, against advice, the first of the guests.",
    picture: "above",
    alt: "The lodge from above, a ring of grass roofs stepping down to the gate",
    body: [
      {
        text: "The ring now stands at its full height on the hill side and steps down to a single storey at the gate, so that the evening gets into the yard last and stays longest.",
      },
      {
        title: "On the high side",
        list: [
          "turf laid on storeys five and six",
          "larch boards up to the eaves, left to go grey",
          "gutters turned so that rain falls past the windows and not on to them",
        ],
      },
      { picture: "court", alt: "The yard with its pond, five storeys of lit rooms behind it" },
      {
        title: "At the gate",
        list: [
          "both leaves hung, both open",
          "flagstones down as far as the third lantern",
          "a stile built beside the gate for those who would rather",
        ],
      },
      { picture: "ridge", alt: "The outside of the ring in the last light, spruces below it" },
    ],
  },
  {
    slug: "larch-and-stone",
    kind: "building",
    date: "31/10",
    title: "Larch and stone",
    lead: "The ground floor is stone because sheep lean on things. Everything above it is larch.",
    picture: "gate",
    alt: "The two ends of the ring either side of the path",
    body: [
      {
        text: "The arches were set out with a rope and a peg in the middle of what is now the pond. Every bay is the same width as every other, which cannot be said of the guests.",
      },
      {
        title: "Done this month",
        list: [
          "thirty-three arches keyed",
          "the round bench built in and sat on",
          "chimney drawing well, wind from the west",
        ],
      },
      { picture: "night", alt: "The lodge at night with its windows lit" },
    ],
  },
  {
    slug: "a-rope-and-a-peg",
    kind: "building",
    date: "12/09",
    title: "A rope and a peg",
    lead: "Before there was a house there was a fold here, and before that a place where the wind happened not to blow.",
    picture: "meadow",
    alt: "The lodge across the meadow with sheep in the foreground",
    body: [
      {
        text: "We kept the ring and made it thicker. A fold is the only plan a sheep will walk into without being asked.",
      },
      {
        title: "To be done before winter",
        list: ["roofs", "doors", "the question of who sleeps nearest the stove"],
      },
      { picture: "gate", alt: "The path with lanterns leading to the gate" },
    ],
  },
];
