// Everything the page says, and the work it shows. The original's copy (its author's bio, clients and
// numbers) is replaced by ours: the experiments on this site. The still page (components/still.tsx)
// and the scene's markup (components/scene.tsx) read it too.
export interface Chapter {
  /** The world this chapter belongs to. */
  id: string;
  title: string;
  line: string;
  /** Number / caption pairs shown under the line. */
  stats?: Array<[string, string]>;
  /** A quiet chapter shows no title card. */
  quiet?: boolean;
}

export interface WorkMedia {
  type: "image" | "video";
  src: string;
  label?: string;
  /** A lighter video for the modal's thumbnail. */
  thumb?: string;
  /** A video with sound plays with controls, unmuted and once. */
  sound?: boolean;
}

export interface Work {
  id: string;
  name: string;
  tag: string;
  color: string;
  desc: string;
  href: string;
  cover: WorkMedia;
  media: WorkMedia[];
}

const ASSET = import.meta.env.BASE_URL.replace(/\/$/, "");
const WORK = `${ASSET}/media/work`;

export const SITE = "https://experiments.leochiu.com/";
export const REPO = "https://github.com/leochiu-a/experiments";

export const PERSON = { name: "Leo Chiu", initials: "LC" };
export const INTRO = "Leo Chiu — motion, WebGL and code, one experiment at a time.";
export const FINALE = {
  kicker: "Front-end engineer · Motion · WebGL",
  title: ["One person.", "One thread."],
};
export const FOOTER = {
  kicker: "Next experiment · 2026",
  title: ["Let’s see ", "what’s next."],
  link: { label: "experiments.leochiu.com", href: SITE },
  links: [
    { label: "All experiments ↗", href: SITE },
    { label: "Code ↗", href: REPO },
  ],
  rights: "© 2026 Leo Chiu",
};

// One per world, in scroll order (the ids are the worlds').
export const CHAPTERS: Chapter[] = [
  {
    id: "origin",
    title: "One person",
    line: "Front-end engineer. Motion, WebGL and code — every experiment on this site, one at a time.",
  },
  {
    id: "memory",
    title: "Learn it by taking it apart",
    line: "",
  },
  {
    id: "refraction",
    title: "A new frame of mind",
    line: "Every tool, one frame.",
  },
  {
    id: "work",
    title: "The work",
    line: "An atlas, a newspaper, a croissant and an orbit. Contour, The Fold, Maison Crumb, Orbit.",
  },
  {
    id: "threshold",
    title: "Shipped",
    line: "Experiments built, credited and live. And sites like this one.",
    stats: [
      ["6", "experiments on one site"],
      ["1", "Cloudflare Worker serves them all"],
    ],
  },
  {
    id: "network",
    title: "What’s next",
    line: "Find a site that moves. Take it apart, build it again.",
    stats: [
      ["5", "sites rebuilt, each credited"],
      ["1", "skill that built them"],
    ],
  },
];

// The tags around the frame in "A new frame of mind": what one experiment takes.
export const FRAME_TAGS = ["Scroll", "3D", "Motion", "Shaders", "Type"];

// The work: four experiments, as the original's four projects.
export const WORKS: Work[] = [
  {
    id: "contour",
    name: "Contour",
    tag: "Atlas · WebGL · Flight",
    color: "#e8b06a",
    desc: "A trail atlas of one range: relief drawn in code, and a WebGL flight along the ridge as you scroll.",
    href: `${SITE}contour/`,
    cover: { type: "image", src: `${WORK}/contour/cover.webp` },
    media: [
      { type: "image", src: `${WORK}/contour/cover.webp` },
      { type: "image", src: `${WORK}/contour/2.webp` },
      { type: "image", src: `${WORK}/contour/3.webp` },
      { type: "image", src: `${WORK}/contour/4.webp` },
    ],
  },
  {
    id: "fold",
    name: "The Fold",
    tag: "Newspaper · Scroll · Paper",
    color: "#d9d2c3",
    desc: "A newspaper on one continuous roll: columns set like print, folded and turned by the scroll.",
    href: `${SITE}fold/`,
    cover: { type: "image", src: `${WORK}/fold/cover.webp` },
    media: [
      { type: "image", src: `${WORK}/fold/cover.webp` },
      { type: "image", src: `${WORK}/fold/2.webp` },
      { type: "image", src: `${WORK}/fold/3.webp` },
      { type: "image", src: `${WORK}/fold/4.webp` },
    ],
  },
  {
    id: "orbit",
    name: "Orbit",
    tag: "Portfolio · Slider · Sphere",
    color: "#ff2a48",
    desc: "A portfolio of these experiments on a slider, a gallery and a sphere you can spin.",
    href: `${SITE}orbit/`,
    cover: { type: "image", src: `${WORK}/orbit/cover.webp` },
    media: [
      { type: "image", src: `${WORK}/orbit/cover.webp` },
      { type: "image", src: `${WORK}/orbit/2.webp` },
      { type: "image", src: `${WORK}/orbit/3.webp` },
      { type: "image", src: `${WORK}/orbit/4.webp` },
    ],
  },
  {
    id: "crumb",
    name: "Maison Crumb",
    tag: "Film · Scroll · Pastry",
    color: "#b35cff",
    desc: "A croissant baked in one scroll: butter folded, dough laminated, the oven, the plate.",
    href: `${SITE}crumb/`,
    cover: { type: "video", src: `${WORK}/crumb/loop.mp4` },
    media: [
      { type: "video", src: `${WORK}/crumb/loop.mp4`, label: "The oven" },
      { type: "image", src: `${WORK}/crumb/2.webp` },
      { type: "image", src: `${WORK}/crumb/3.webp` },
      { type: "image", src: `${WORK}/crumb/4.webp` },
    ],
  },
];

// The ticker lines on the last world's ribbons.
export const TICKER = [
  "ONE THREAD · ONE THREAD · ",
  "ORIGIN > MEMORY > REFRACTION > ",
  "WORK · THRESHOLD · NETWORK · ",
  "NETWORK 06 · ALL CONNECTED · ",
  "SIGNAL 001 · 002 · 003 · ",
  "HOLD ON · HOLD ON · ",
  "06:32:17 · LINK OK · ",
  "EVERYTHING IS CONNECTED · ",
  "CONTOUR · FOLD · CRUMB · ORBIT · ",
  "FOLLOW THE RED LINE · ",
  "SYNC 99.8% · NODE 42 · ",
  "THE THREAD HOLDS · ",
];

// The music: two loops generated by scripts/music.mjs, played in turn.
export const SONGS = [`${ASSET}/media/audio/thread-a.mp3`, `${ASSET}/media/audio/thread-b.mp3`];
