/** What hangs on the noticeboard: other experiments on this site. `slug` is the path and the poster's name. */
export type Notice = { slug: string; title: string; text: string };

export const BOARD: Notice[] = [
  { slug: "vanitas", title: "Vanitas", text: "Seven still lifes that catch fire and become the next one." },
  { slug: "wrack", title: "Wrack", text: "Scroll, and the tide goes out on a story cut into sand." },
  { slug: "orlo", title: "Orlo", text: "A plant saucer is launched as if it were a telephone." },
  { slug: "umbel", title: "Umbel", text: "Garden chairs for beetles. Turn them round, paint them." },
  { slug: "tethera", title: "Tethera", text: "A rest house for sheep, woven out of upright threads." },
  { slug: "flapjack", title: "Flapjack", text: "A workshop that builds boards out of flipping discs." },
  { slug: "contour", title: "Contour", text: "A paper map stands up and you walk its ridge." },
  { slug: "crumb", title: "Maison Crumb", text: "One croissant, from the egg to the plate." },
];
