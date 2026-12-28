// The experiments on the site, newest first. `path` must match the app's Vite `base`; `poster` is a
// still of the experiment in public/posters.
export type Experiment = {
  path: string;
  title: string;
  summary: string;
  tools: string;
  poster: string;
};

export const EXPERIMENTS: Experiment[] = [
  {
    path: "/mizzle/",
    title: "Mizzle",
    summary:
      "An invented machine for indoor weather. Scroll turns it out of its shell and into a drawing on a planner's desk, shows eight weathers on its glass, and takes it apart by the teaspoon.",
    tools: "three.js · anime.js · Canvas 2D",
    poster: "/posters/mizzle.jpg",
  },
  {
    path: "/dollop/",
    title: "Dollop",
    summary:
      "A mountaineering club for people one centimetre tall, who climb Sunday lunch before it goes cold. Rise out of the steam round Mount Mash, pass a gravy boat, go once round a Brussels sprout, and fly along the range to the pudding.",
    tools: "WebGL2 · Blender · Lenis",
    poster: "/posters/dollop.jpg",
  },
  {
    path: "/lent/",
    title: "Lent",
    summary:
      "Sixty years of borrowing on one invented street. Follow a blue casserole from door to door, see a wheelbarrow go through seven pairs of hands, and watch a thousand things gather round whoever borrowed them.",
    tools: "WebGL2 · Blender · Lenis",
    poster: "/posters/lent.jpg",
  },
  {
    path: "/valance/",
    title: "Valance",
    summary:
      "There is a railway under the bed, and it has never run on time. Scroll and a sunset film of a tin train turns into wires you fly through; then count your marbles to learn how late it will be.",
    tools: "Blender · WebGL2 · GSAP · Lenis",
    poster: "/posters/valance.jpg",
  },
  {
    path: "/snout/",
    title: "Snout",
    summary:
      "A comic about a star-nosed mole who digs in the wrong direction. Pick a matchbox, turn seven pages by hand and press a panel to look closer: every drawing is code and never quite holds still.",
    tools: "three.js · Canvas 2D ink · GLSL · GSAP",
    poster: "/posters/snout.jpg",
  },
  {
    path: "/whorl/",
    title: "Whorl",
    summary:
      "Otis is a garden snail who races along walls, two metres at a time. Rub him with the pointer to see his helmet, look through his twelve painted shells, and count the days to the Egg Cup.",
    tools: "WebGL2 · GSAP · Lenis · Blender",
    poster: "/posters/whorl.jpg",
  },
  {
    path: "/lug/",
    title: "Lug",
    summary:
      "A removals firm of fourteen animals who walk everything over. A wide road lays itself down the page as you scroll, and a goat, a lost frog and two geese with horns come along it.",
    tools: "SVG · GSAP · Lenis · View Transitions",
    poster: "/posters/lug.jpg",
  },
  {
    path: "/float/",
    title: "Float",
    summary:
      "An island to drive round in a milk van. Knock its name over, bowl a cheese at ten bottles, take six pints out before the sun is up, or go for a swim.",
    tools: "three.js · Rapier · GLSL · Web Audio",
    poster: "/posters/float.jpg",
  },
  {
    path: "/vanitas/",
    title: "Vanitas",
    summary:
      "Release notes for things that do not move. Seven oil paintings, made in layers, burn into one another as you scroll, with torn paper laid over them for the small print.",
    tools: "WebGL2 · Lenis · Blender · GLSL",
    poster: "/posters/vanitas.jpg",
  },
  {
    path: "/wrack/",
    title: "Wrack",
    summary:
      "Scroll lowers the sea. Words cut into the sand hold water, what lies deeper is older, and when the tide turns it takes your writing and rearranges the first sentence.",
    tools: "WebGL2 · Lenis · Blender · Web Audio",
    poster: "/posters/wrack.jpg",
  },
  {
    path: "/orlo/",
    title: "Orlo",
    summary:
      "The launch of a plant saucer, told by one canvas: it leaves the workbench, rests in a hand, comes out of a wrapper, takes the heat and turns its secret over.",
    tools: "three.js · Lenis · Blender · GLSL",
    poster: "/posters/orlo.jpg",
  },
  {
    path: "/umbel/",
    title: "Umbel",
    summary:
      "Garden furniture for insects: twenty-one pieces to turn in the hand and paint, five places drawn up over each other, and the shadow of leaves on the page.",
    tools: "GSAP · Lenis · three.js · Blender · SVG drawings",
    poster: "/posters/umbel.jpg",
  },
  {
    path: "/tethera/",
    title: "Tethera",
    summary:
      "A rest house for counted sheep: hills, clouds and a flock woven out of upright threads, and a moon that opens until the page is light.",
    tools: "GSAP · Lenis · WebGL2 bar weave · Blender",
    poster: "/posters/tethera.jpg",
  },
  {
    path: "/flapjack/",
    title: "Flapjack",
    summary:
      "A workshop for boards that flip: one 4 × 4 letter shades everything, rows of work open in place, and the bar has opinions.",
    tools: "GSAP · Lenis · WebGL2 dithering · path tracer in a shader",
    poster: "/posters/flapjack.jpg",
  },
  {
    path: "/eave/",
    title: "Eave",
    summary:
      "A house whose residents are swallows: an arch opens on the pool, evening falls at a click, and the page turns sideways towards the sea.",
    tools: "GSAP · Lenis · Blender · WebGL · CSS masks",
    poster: "/posters/eave.jpg",
  },
  {
    path: "/spare/",
    title: "Spare",
    summary:
      "A story about the hour nobody booked: draw a ring to start, hold to break the glass, burn the banknotes, end in an idle town.",
    tools: "three.js · skinned hand in code · Blender · Web Audio",
    poster: "/posters/spare.jpg",
  },
  {
    path: "/inkwell/",
    title: "Inkwell",
    summary:
      "A drawing with no colour walks through thirteen woodcut panels to find ink: hold to reach, hold to pour, and watch it soak his robe.",
    tools: "three.js · ink-line shaders · cloth in code · Web Audio",
    poster: "/posters/inkwell.jpg",
  },
  {
    path: "/thread/",
    title: "One Thread",
    summary:
      "One scroll through six worlds on a red thread: volumetric fog, a cracking egg, a mannequin that wakes and flies.",
    tools: "three.js · WebGL2 post-processing · Web Audio",
    poster: "/posters/thread.jpg",
  },
  {
    path: "/syllabus/",
    title: "Syllabus",
    summary:
      "A season of lectures on how these experiments move: a modular word, pinned grid scenes and pictures that ripple under the pointer.",
    tools: "GSAP ScrollTrigger · OGL WebGL · Lenis",
    poster: "/posters/syllabus.jpg",
  },
  {
    path: "/orbit/",
    title: "Orbit",
    summary:
      "A portfolio of these experiments on a slider, a gallery and a sphere, each view handing its pictures to the next.",
    tools: "WebGL · three.js · GSAP",
    poster: "/posters/orbit.jpg",
  },
  {
    path: "/crumb/",
    title: "Maison Crumb",
    summary:
      "A croissant from cracked egg to plate in one scroll: AI video cut into frames and scrubbed on a canvas.",
    tools: "Canvas 2D image sequence · GSAP ScrollTrigger · Lenis",
    poster: "/posters/crumb.jpg",
  },
  {
    path: "/contour/",
    title: "Contour",
    summary:
      "A trail atlas of an invented range. The map lifts into relief and the camera walks the Ridge Route as you scroll.",
    tools: "Canvas 2D · WebGL2 · Lenis",
    poster: "/posters/contour.jpg",
  },
  {
    path: "/fold/",
    title: "The Fold",
    summary:
      "A newspaper about the words the web took from print, set on one continuous roll with a working press.",
    tools: "WebGL2 halftone · Canvas 2D · Lenis",
    poster: "/posters/fold.jpg",
  },
];
