import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { GRID } from "./blocks.js";
import { onResize, viewport } from "./viewport.js";

let gridLines = null;
function layoutGridLines() {
  let e = [1, 2, 3, 4].flatMap((e) => [
    [GRID.COLUMN[e], 0],
    [GRID.RIGHT[e], -1],
  ]);
  [...gridLines.children].forEach((t, n) => {
    let [r, i] = e[n];
    t.style.left = `${Math.round(r * viewport.scale) + i}px`;
  });
}
export function initGridLines(e, { from: t, until: n }) {
  gridLines = document.createElement("div");
  gridLines.className = "grid-lines";
  for (let e = 0; e < 8; e++) gridLines.appendChild(document.createElement("i"));
  e.prepend(gridLines);
  layoutGridLines();
  onResize(() => {
    layoutGridLines();
    ScrollTrigger.refresh();
  });
  let r = (e) => gridLines.classList.toggle("is-on", e.scroll() >= e.start);
  return (
    ScrollTrigger.create({
      trigger: t,
      start: "top top",
      end: "max",
      onToggle: r,
      onUpdate: r,
      onRefresh: r,
    }),
    gsap.to(gridLines, {
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: n, start: "bottom bottom", end: "bottom top", scrub: true },
    }),
    gridLines
  );
}
