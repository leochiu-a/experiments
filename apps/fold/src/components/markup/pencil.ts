// The blue pencil's strokes over the desk copy (bundle `Cn` and `wn`'s `p`).
// Strokes follow the laid-out words, so they are drawn from measurements after each render,
// into an SVG laid over the copy.

import type { Word } from "./copy";

const SVG_NS = "http://www.w3.org/2000/svg";

/** A small seeded wobble in [-0.5, 0.5), so a word's stroke is the same every time it is drawn. */
export function wobble(seed: number): () => number {
  let state = seed * 9301 + 49297;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280 - 0.5;
  };
}

/** The path for one line box of a marked word, in the copy's coordinates. */
function stroke(
  mark: Word["mark"],
  left: number,
  right: number,
  top: number,
  height: number,
  jitter: () => number,
) {
  const width = right - left;
  if (mark === "strike") {
    const y = top + height * 0.56;
    return `M${left - 3} ${y + jitter() * 3} C${left + width * 0.3} ${y + jitter() * 4}, ${left + width * 0.7} ${y + jitter() * 4}, ${right + 3} ${y + jitter() * 3}`;
  }
  if (mark === "italic") {
    const y = top + height * 0.94;
    return `M${left - 1} ${y + jitter() * 2} C${left + width * 0.4} ${y + jitter() * 3}, ${left + width * 0.6} ${y + jitter() * 3}, ${right + 1} ${y + jitter() * 2}`;
  }
  if (mark === "bold") {
    const y = top + height * 0.95;
    const waves = Math.max(2, Math.round(width / 9));
    const step = width / waves;
    let d = `M${left} ${y}`;
    for (let n = 0; n < waves; n += 1) d += ` q${step / 2} ${n % 2 ? 4.5 : -4.5} ${step} 0`;
    return d;
  }
  // The caret sits under the gap before the word.
  const y = top + height;
  return `M${left - 7} ${y + 3} L${left - 2} ${y - 6 + jitter() * 2} L${left + 3} ${y + 3}`;
}

/**
 * Redraw every mark on the copy. Words marked a moment ago (`fresh`) get `pencil__new`,
 * which fold.css draws on, when `drawOn` is set.
 */
export function drawPencil(copy: HTMLElement, pencil: SVGSVGElement, words: Word[], drawOn: boolean) {
  const box = copy.getBoundingClientRect();
  pencil.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  const paths: SVGPathElement[] = [];
  words.forEach((word, index) => {
    if (!word.mark) return;
    const span = copy.querySelector(`[data-word="${index}"]`);
    if (!span) return;
    const jitter = wobble(index + 1);
    for (const rect of span.getClientRects()) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute(
        "d",
        stroke(
          word.mark,
          rect.left - box.left,
          rect.right - box.left,
          rect.top - box.top,
          rect.height,
          jitter,
        ),
      );
      path.setAttribute("pathLength", "1");
      if (drawOn && word.fresh) path.setAttribute("class", "pencil__new");
      paths.push(path);
    }
  });
  pencil.replaceChildren(...paths);
}
