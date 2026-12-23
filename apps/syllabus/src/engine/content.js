// Everything the page says, in one place. The original's lecture index for Grids S03 is replaced by
// a syllabus of how the experiments on this site are built: each lecture is a chapter of the
// motion-site notes (.claude/skills/motion-site), timed at reading speed (its words at 200 a minute).
const BASE = import.meta.env.BASE_URL;

const REPO = "https://github.com/leochiu-a/experiments";
export const NOTES = `${REPO}/tree/main/.claude/skills/motion-site`;
export const SOURCE = `${REPO}/tree/main/apps/syllabus`;
export const SITE = "https://experiments.leochiu.com/";
export const ORIGINAL = "https://grids03.obys.agency/";

// The word in the fixed title and the season tag after it.
export const TITLE = ["Motion", "S01"];

// The intro's two corners and its hint.
export const SERIES = ["Experiments Series", "Leo Chiu"];
export const SEASON = { word: "Motion", href: NOTES };
export const ABOUT_LINES = [" — Season 01. 18 lectures.", "1+ hour on scroll, WebGL and motion."];
export const HINT = "Scroll to Explore";

export const TRAILER_CARD = { title: ["Trailer:", "About Motion, Season", "and Contents..."], time: "00:33" };

export const LECTURES = [
  { title: ["Introduction:", "About Motion, Season", "and Contents..."], time: "07:06" },
  { title: ["Pinning the Motion:", "Triggers, Ranges,", "Key Frames..."], time: "02:23" },
  { title: ["Cloning a Reference:", "Capture, Map and", "Port the Bundle..."], time: "05:30" },
  { title: ["Architecture:", "State on the Root,", "One Motion Switch..."], time: "04:55" },
  { title: ["Smooth Scroll:", "Lenis, Pre-Paint and", "the Motion Store..."], time: "04:02" },
  { title: ["Scroll and Time:", "Ranges, Not Durations,", "Pinned Scenes..."], time: "04:31" },
  { title: ["Scroll Drive:", "Values That Follow", "the Scroll, Eased..."], time: "02:37" },
  { title: ["Shared Clock:", "Many Small Loops", "on One Ticker..."], time: "01:21" },
  { title: ["Type in Motion:", "Masks, Substitutes", "and Fitted Lines..."], time: "01:59" },
  { title: ["Keeping the Line:", "Layout That Moves", "Under the Reader..."], time: "00:38" },
  { title: ["Canvas 2D:", "Plates, Halftone", "and the Loupe..."], time: "03:55" },
  { title: ["WebGL:", "Page as a Plane,", "DOM to Texture..."], time: "07:32" },
  { title: ["Raw WebGL2:", "Shaders, Meshes", "and Passes..."], time: "04:31" },
  { title: ["three.js:", "Models, Lights", "and Addons..."], time: "02:56" },
  { title: ["Camera Paths:", "Flights Mapped", "to the Scroll..."], time: "02:33" },
  { title: ["Verification:", "Screenshots, Smoke", "and Frame Times..."], time: "03:42" },
  { title: ["Pitfalls:", "Every Failure Seen", "and Its Fix..."], time: "04:56" },
  { title: ["Season 02:", "Behind the Scenes", "of What's Next (Coming...)"], time: "~05:00" },
];

// The picture of card n (00 is the trailer's), cut from screenshots of the experiments by
// scripts/media.mjs at the original's sizes.
export const picture = (n) => `${BASE}media/pictures/${n}.webp`;
export const TRAILER_FILM = `${BASE}media/trailer.mp4`;

// The 4-column scene.
export const STEPS = ["Set Columns", "Pick a Gutter", "Add Margins"];
export const CAPTIONS = [
  ["4-Column", "Grid"],
  ["10 px", "Gutter"],
  ["20 px", "Margin"],
];

// The falling words: "Eases are just tools ...but these tools are powerful."
export const SAYING = { word: "EASES", are: "ARE", just: "JUST", tools: "TOOLS", power: "POWERFUL" };
export const BAND_WORDS = ["...but", "these tools", "are..."];

// About.
export const ABOUT_WORD = "About";
export const ABOUT_LINK = { word: "Motion", href: NOTES };
export const ABOUT_COPY = [
  "Motion is the syllabus of how the experiments on",
  "this site are built: from reading a reference site",
  "to scroll scenes, WebGL, canvas and the checks",
  "that keep them honest. Each lecture is a chapter",
  "of the notes, timed at reading speed.",
  "",
  "This page studies the motion of Grids S03 by Obys:",
  "its preloader, columns, falling words and ripples,",
  "ported from its bundle and set with our own words",
  "and pictures cut from the experiments.",
];
export const ABOUT_ROWS = [
  {
    n: "01",
    lines: ["Motion S01:", "18 lectures and an hour", "of reading on motion."],
    say: "Read the Notes",
    href: NOTES,
  },
  {
    n: "02",
    lines: ["All Experiments:", "Five pages, one", "Worker, one repo."],
    say: "See All",
    href: SITE,
  },
  {
    n: "03",
    lines: ["The Original:", "Grids S03 by Obys,", "the motion studied here."],
    say: "Visit Grids",
    href: ORIGINAL,
  },
  {
    n: "04",
    lines: ["Source Code:", "Every module of this page,", "open on GitHub."],
    say: "Read Code",
    href: SOURCE,
  },
];
export const CREDITS = [
  ["Motion:", "Obys, Grids S03"],
  ["Content:", "Leo Chiu"],
  ["Typography:", "Inter Tight by Rasmus Andersson"],
];
export const RIGHTS = "Made for study. ©2026 ";
export const RIGHTS_LINK = { word: "Leo Chiu", href: SITE };

// Phones get the original's stub: the word, and this note.
export const STUB_NOTE = [
  "Sorry, this experience is designed for desktop.",
  { turn: true },
  "Meanwhile visit ",
  { word: "the experiments", href: SITE },
  " and ",
  { word: "the notes", href: NOTES },
  ".",
];
