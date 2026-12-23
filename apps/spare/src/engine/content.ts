// The words of the story and where they stand. The engine draws them on the canvas.

/** How far one has to scroll through each act, in wheel pixels. The last one is a map: no scroll. */
export const LENGTHS = [4000, 5600, 7200, 7000, 0];
/** The hour each act starts at, for the ruler. */
export const HOURS = ["09:00", "12:00", "15:00", "18:00", "21:00"];
/** Seconds to hold at the end of an act before the next one starts; 0: it follows by itself. */
export const HOLDS = [2.6, 0, 1.6, 0, 0];
/** What an act is worth. Five of them make the hour. */
export const WORTH = 12;

/** A run of letters: face, size (em), text, and how far to shift it from where the last one ended. */
export type Run = ["serif" | "italic" | "script" | "logo", number, string, number?, number?];
export type Line = { x: number; y: number; runs: Run[] };
export type Phrase = {
  act: number;
  /** Progress through the act: starts to appear, is all there, starts to go, is gone. */
  at: [number, number, number, number];
  /** Where it is pinned, and how wide it is there: share of the window, wide and narrow. */
  pin: "middle" | "top-left" | "bottom-right" | "bottom-left";
  wide: [number, number];
  tone: "leaf" | "glow" | "slate" | "sky";
  /** Behind the hand rather than over everything. */
  behind?: boolean;
  /** Grows from nothing while it appears. */
  grow?: boolean;
  lines: Line[];
};

const w = (x: number, y: number, ...runs: Run[]): Line => ({ x, y, runs });

export const PHRASES: Phrase[] = [
  // I
  {
    act: 0,
    at: [-0.02, 0.0, 0.035, 0.07],
    pin: "middle",
    wide: [0.42, 0.82],
    tone: "slate",
    lines: [
      w(1.75, 0, ["serif", 1, "You"]),
      w(0, 0.78, ["script", 1.75, "P", 0, 0.1], ["serif", 1, "lanned", 0.02]),
    ],
  },
  {
    act: 0,
    at: [0.17, 0.24, 0.4, 0.46],
    pin: "top-left",
    wide: [0.27, 0.5],
    tone: "leaf",
    lines: [
      w(0, 0, ["script", 1.7, "E", 0, 0.12], ["serif", 1, "very", -0.12]),
      w(1.15, 0.72, ["serif", 0.72, "hour would"]),
    ],
  },
  {
    act: 0,
    at: [0.27, 0.34, 0.45, 0.51],
    pin: "bottom-right",
    wide: [0.15, 0.3],
    tone: "leaf",
    lines: [w(0.72, 0, ["serif", 0.72, "buy"]), w(0, 0.78, ["italic", 1.25, "You"])],
  },
  {
    act: 0,
    at: [0.64, 0.74, 0.84, 0.92],
    pin: "middle",
    wide: [0.22, 0.46],
    tone: "leaf",
    behind: true,
    lines: [w(0, 0, ["italic", 1, "REST"])],
  },
  // II
  {
    act: 1,
    at: [0.05, 0.1, 0.15, 0.2],
    pin: "middle",
    wide: [0.12, 0.3],
    tone: "glow",
    behind: true,
    lines: [w(0, 0, ["italic", 1, "But,"])],
  },
  {
    act: 1,
    at: [0.22, 0.32, 0.38, 0.46],
    pin: "middle",
    wide: [0.45, 0.86],
    tone: "glow",
    behind: true,
    lines: [
      w(0.1, 0, ["script", 0.85, "T", 0, 0.02], ["serif", 0.5, "hat’s", 0.04]),
      w(0, 0.8, ["serif", 1.15, "Nonsense"]),
    ],
  },
  // III
  {
    act: 2,
    at: [0.11, 0.17, 0.27, 0.32],
    pin: "bottom-left",
    wide: [0.25, 0.5],
    tone: "glow",
    lines: [
      w(0, 0, ["serif", 0.85, "Work"]),
      w(0.35, 0.8, ["script", 1.3, "pays"], ["serif", 0.6, "in", 0.12]),
    ],
  },
  {
    act: 2,
    at: [0.3, 0.37, 0.41, 0.46],
    pin: "middle",
    wide: [0.42, 0.8],
    tone: "glow",
    lines: [w(0, 0, ["script", 2, "P", 0, 0.1], ["serif", 1, "aper", -0.22])],
  },
  {
    act: 2,
    at: [0.45, 0.5, 0.57, 0.62],
    pin: "top-left",
    wide: [0.23, 0.46],
    tone: "glow",
    lines: [w(0, 0, ["serif", 0.8, "but"]), w(0, 0.8, ["serif", 1, "Sundays"])],
  },
  {
    act: 2,
    at: [0.5, 0.55, 0.61, 0.66],
    pin: "bottom-right",
    wide: [0.26, 0.5],
    tone: "glow",
    lines: [
      w(1.7, 0, ["serif", 0.65, "ask for"]),
      w(0, 0.75, ["script", 1.5, "S", 0, 0.06], ["serif", 1, "omeone", -0.12]),
    ],
  },
  {
    act: 2,
    at: [0.63, 0.67, 0.7, 0.735],
    pin: "middle",
    wide: [0.26, 0.55],
    tone: "glow",
    lines: [w(0, 0, ["serif", 1, "who can"]), w(1.15, 0.8, ["serif", 1, "sit"])],
  },
  {
    act: 2,
    at: [0.72, 0.76, 0.785, 0.82],
    pin: "middle",
    wide: [0.32, 0.64],
    tone: "glow",
    lines: [w(0, 0, ["script", 1.9, "S", 0, 0.08], ["serif", 1.1, "till", 0.06])],
  },
  {
    act: 2,
    at: [0.805, 0.84, 0.865, 0.895],
    pin: "middle",
    wide: [0.3, 0.62],
    tone: "glow",
    lines: [
      w(1.0, 0, ["serif", 0.6, "mind the"]),
      w(0, 0.95, ["script", 1.8, "G", 0, 0.06], ["serif", 1.25, "ap", 0.02]),
    ],
  },
  {
    act: 2,
    at: [0.885, 0.91, 0.93, 0.95],
    pin: "middle",
    wide: [0.3, 0.6],
    tone: "glow",
    lines: [
      w(0, 0, ["serif", 0.6, "and that’s"]),
      w(0.5, 0.95, ["script", 1.6, "W", 0, 0.06], ["serif", 1.1, "hen", -0.12]),
    ],
  },
  // IV
  {
    act: 3,
    at: [0.0, 0.08, 0.11, 0.16],
    pin: "middle",
    wide: [0.38, 0.8],
    tone: "slate",
    grow: true,
    lines: [w(0, 0, ["script", 1.5, "I", 0, 0.06], ["serif", 1, "ntroducing", -0.05])],
  },
  {
    act: 3,
    at: [0.15, 0.21, 0.25, 0.3],
    pin: "middle",
    wide: [0.42, 0.78],
    tone: "sky",
    lines: [w(0, 0, ["logo", 1, "spare"])],
  },
  {
    act: 3,
    at: [0.28, 0.34, 0.37, 0.42],
    pin: "middle",
    wide: [0.4, 0.8],
    tone: "sky",
    lines: [
      w(0, 0, ["serif", 0.55, "where"]),
      w(
        0.5,
        0.85,
        ["script", 1.4, "N", 0, 0.06],
        ["serif", 1, "othing", 0.0],
        ["serif", 0.55, "gets done", 0.2],
      ),
    ],
  },
  {
    act: 3,
    at: [0.4, 0.45, 0.49, 0.54],
    pin: "middle",
    wide: [0.38, 0.8],
    tone: "sky",
    lines: [
      w(0, 0, ["script", 1.2, "Real"]),
      w(1.25, 0.75, ["serif", 1, "quiet"], ["serif", 0.5, "with the", 0.18, -0.3]),
      w(3.3, 0.95, ["serif", 0.5, "phone off"]),
    ],
  },
  {
    act: 3,
    at: [0.52, 0.57, 0.61, 0.66],
    pin: "middle",
    wide: [0.38, 0.8],
    tone: "sky",
    lines: [
      w(0, 0, ["script", 1.2, "Real"]),
      w(1.25, 0.75, ["serif", 1, "chairs"], ["serif", 0.5, "that want", 0.18, -0.3]),
      w(3.45, 0.95, ["serif", 0.5, "no reply"]),
    ],
  },
  {
    act: 3,
    at: [0.64, 0.69, 0.73, 0.78],
    pin: "middle",
    wide: [0.38, 0.8],
    tone: "sky",
    lines: [
      w(0, 0, ["script", 1.2, "Real"]),
      w(1.25, 0.75, ["serif", 1, "daylight"], ["serif", 0.5, "at an odd", 0.18, -0.3]),
      w(4.1, 0.95, ["serif", 0.5, "time"]),
    ],
  },
  {
    act: 3,
    at: [0.76, 0.81, 0.85, 0.89],
    pin: "middle",
    wide: [0.42, 0.82],
    tone: "slate",
    lines: [
      w(
        0,
        0,
        ["serif", 0.6, "GET", 0, -0.35],
        ["script", 1.6, "L", 0.1, 0.1],
        ["serif", 1, "ost", -0.1],
        ["serif", 0.6, "into", 0.18],
      ),
    ],
  },
  {
    act: 3,
    at: [0.87, 0.91, 0.94, 0.97],
    pin: "middle",
    wide: [0.4, 0.82],
    tone: "slate",
    lines: [
      w(0, 0, ["serif", 0.8, "the town’s"]),
      w(1.1, 0.75, ["serif", 0.8, "least useful"]),
      w(0.4, 1.6, ["script", 1.2, "P", 0, 0.06], ["serif", 0.8, "laces", 0.04]),
    ],
  },
];

/** The same words as plain sentences, for the still page and screen readers. */
export const TOLD = [
  { title: "You planned", text: "Every hour would buy you rest." },
  { title: "But, that’s nonsense", text: "The sums do not work out:" },
  {
    title: "Work pays in paper",
    text: "But Sundays ask for someone who can sit still. Mind the gap, and that’s when.",
  },
  {
    title: "Introducing Spare",
    text: "Where nothing gets done. Real quiet with the phone off. Real chairs that want no reply. Real daylight at an odd time.",
  },
  { title: "Get lost", text: "Into the town’s least useful places." },
];

/** What is written on the panes: plain arithmetic about an hour. */
export const PANES: { big: string; lines: string[] }[] = [
  { big: "24", lines: ["hours a day.", "Everyone gets", "the same."] },
  { big: "168", lines: ["hours a week.", "None of them", "roll over."] },
  { big: "52", lines: ["Mondays a year", "and only as many", "Sundays."] },
  { big: "1,440", lines: ["minutes a day.", "Nobody has", "saved one yet."] },
  { big: "0", lines: ["hours carried", "over from", "last year."] },
];

/** Scraps of somebody’s list. */
export const SCRAPS = [
  "Reply to the reply.",
  "Move the meeting about moving the meeting.",
  "Find time to find time.",
  "Rest, but tracked.",
  "Read the summary of the summary.",
  "Water the desk plant. It is plastic.",
  "Be spontaneous on Thursday.",
  "Clear the list, then list it.",
];

export type PlaceId =
  | "hall"
  | "lido"
  | "library"
  | "teahouse"
  | "armchair"
  | "listening"
  | "observatory"
  | "wheel"
  | "clock";
export const PLACES: { id: PlaceId; name: string; line: string; open: string }[] = [
  {
    id: "hall",
    name: "The Hall of Spare Hours",
    line: "Hand in an hour nobody booked. Get the same one back.",
    open: "Always open",
  },
  {
    id: "lido",
    name: "The Slow Lido",
    line: "Eight lanes. Laps are not counted, by order of the council.",
    open: "Dawn to dusk",
  },
  {
    id: "library",
    name: "The Late Library",
    line: "Fines run the other way: the longer you keep it, the better.",
    open: "After ten",
  },
  {
    id: "teahouse",
    name: "The Teapot",
    line: "One pot, one table, no takeaway cups.",
    open: "While it is warm",
  },
  {
    id: "armchair",
    name: "The Armchair",
    line: "Four floors of sitting down. Bring a cushion.",
    open: "Sit when you like",
  },
  {
    id: "listening",
    name: "The Listening Room",
    line: "Both sides of the record, in order, with nobody talking.",
    open: "33 turns a minute",
  },
  {
    id: "observatory",
    name: "The Observatory",
    line: "The light you see left before your inbox existed.",
    open: "Clear nights",
  },
  {
    id: "wheel",
    name: "The Slow Wheel",
    line: "One turn takes an hour. That is the whole ride.",
    open: "One turn at a time",
  },
  {
    id: "clock",
    name: "The Stopped Clock",
    line: "Right twice a day, and in no hurry about the rest.",
    open: "Ten past twelve",
  },
];
