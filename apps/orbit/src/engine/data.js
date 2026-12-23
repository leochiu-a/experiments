// The works on the page: the other experiments on this site, and this one. Same shape as the
// original's data.js; only the content is ours. Pictures are screenshots of each experiment
// (scripts/media.mjs), cut to the original's 2799 × 2016 frame.
const BASE = import.meta.env.BASE_URL;

const pictures = (id, count) =>
  Array.from({ length: count }, (_, i) => ({
    src: `${BASE}media/works/${id}/${String(i + 1).padStart(2, "0")}.avif`,
    width: 2800,
    height: 2016,
  }));

const ONE_LINE = { title: -40.2, meta: 88.2 };
const TWO_LINES = { title: -85, meta: 133 };

const CRUMB = pictures("crumb", 8);
const CONTOUR = pictures("contour", 8);
const FOLD = pictures("fold", 8);
const ORBIT = pictures("orbit", 6);
const INDEX = pictures("index", 5);

const visit = (path) => ({ key: "E", label: "Link", value: "Visit site", arrow: true, href: path });

export const SLIDES = [
  {
    id: "crumb",
    title: ["Maison", "Crumb"],
    category: "Bakery",
    year: "2026",
    media: { type: "video", src: `${BASE}media/crumb.mp4`, width: 1280, height: 720 },
    zoom: 1,
    layout: TWO_LINES,
    work: {
      overview:
        "A croissant from cracked egg to plate in one scroll: AI video cut into frames and scrubbed on a canvas.",
      cover: CRUMB[0],
      info: [
        { key: "A", label: "Year", value: "2026" },
        { key: "B", label: "Deliverables", value: "Scroll story" },
        {
          key: "C",
          label: "Original",
          value: "Viktor Oddy",
          arrow: true,
          href: "https://x.com/viktoroddy/status/2130488528811548980",
        },
        { key: "D", label: "Tools", value: "Canvas 2D, GSAP, Lenis" },
        visit("/crumb/"),
      ],
      media: CRUMB.slice(1),
    },
  },
  {
    id: "contour",
    title: ["Contour"],
    category: "Trail atlas",
    year: "2026",
    media: { type: "image", src: `${BASE}media/contour.jpg`, width: 2800, height: 2016 },
    zoom: 1,
    layout: ONE_LINE,
    work: {
      overview:
        "A trail atlas of an invented range. The map lifts into relief and the camera walks the Ridge Route as you scroll.",
      cover: CONTOUR[0],
      info: [
        { key: "A", label: "Year", value: "2026" },
        { key: "B", label: "Deliverables", value: "Atlas, WebGL flight" },
        { key: "C", label: "Tools", value: "Canvas 2D, WebGL2, Lenis" },
        {
          key: "D",
          label: "Code",
          value: "apps/contour",
          arrow: true,
          href: "https://github.com/leochiu-a/experiments/tree/main/apps/contour",
        },
        visit("/contour/"),
      ],
      media: CONTOUR.slice(1),
    },
  },
  {
    id: "fold",
    title: ["The Fold"],
    category: "Editorial",
    year: "2026",
    media: { type: "image", src: `${BASE}media/fold.jpg`, width: 2800, height: 2016 },
    zoom: 1,
    layout: ONE_LINE,
    work: {
      overview:
        "A newspaper about the words the web took from print, set on one continuous roll with a working press.",
      cover: FOLD[0],
      info: [
        { key: "A", label: "Year", value: "2026" },
        { key: "B", label: "Deliverables", value: "Seven pages, one roll" },
        { key: "C", label: "Original", value: "thefold.news", arrow: true, href: "https://thefold.news" },
        { key: "D", label: "Tools", value: "WebGL2 halftone, Canvas 2D" },
        visit("/fold/"),
      ],
      media: FOLD.slice(1),
    },
  },
  {
    id: "orbit",
    title: ["Orbit"],
    category: "Portfolio",
    year: "2026",
    media: { type: "image", src: `${BASE}media/orbit.jpg`, width: 2800, height: 2016 },
    zoom: 1,
    layout: ONE_LINE,
    work: {
      overview:
        "This page: a portfolio of the experiments, on a slider, a gallery and a sphere that hand each picture to the next.",
      cover: ORBIT[0],
      info: [
        { key: "A", label: "Year", value: "2026" },
        { key: "B", label: "Deliverables", value: "Three views, case pages" },
        {
          key: "C",
          label: "Original",
          value: "herasymenkox.com",
          arrow: true,
          href: "https://herasymenkox.com/",
        },
        { key: "D", label: "Tools", value: "WebGL, three.js, GSAP" },
        {
          key: "E",
          label: "Code",
          value: "apps/orbit",
          arrow: true,
          href: "https://github.com/leochiu-a/experiments/tree/main/apps/orbit",
        },
      ],
      media: ORBIT.slice(1),
    },
  },
  {
    id: "index",
    title: ["Experiments"],
    category: "Index",
    year: "2026",
    media: { type: "image", src: `${BASE}media/index.jpg`, width: 2800, height: 2016 },
    zoom: 1,
    layout: ONE_LINE,
    work: {
      overview:
        "Every experiment on one Cloudflare Worker, each its own TanStack Start app, listed newest first.",
      cover: INDEX[0],
      info: [
        { key: "A", label: "Year", value: "2026" },
        { key: "B", label: "Deliverables", value: "Index, site bar" },
        { key: "C", label: "Tools", value: "TanStack Start, Turborepo" },
        {
          key: "D",
          label: "Code",
          value: "leochiu-a/experiments",
          arrow: true,
          href: "https://github.com/leochiu-a/experiments",
        },
        visit("/"),
      ],
      media: INDEX.slice(1),
    },
  },
];

export const PRELOADER_TILES = Array.from(
  { length: 20 },
  (_, i) => `${BASE}media/preloader/${String(i + 1).padStart(2, "0")}.avif`,
);

export const meta = (slide) => `${slide.category} / ${slide.year}`;
