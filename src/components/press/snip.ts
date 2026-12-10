// The snip (bundle 12918–13001): on the Cut and paste page, a pair of scissors cuts along the page's
// cutline as it rises up the screen, leaving a slit behind.

import { motionOn } from "@/lib/proof";
import { clamp } from "./motion-maths";
import { makeScissors, type Scissors } from "./scissors";

const START = 0.88; // of the screen: the cut starts as the line passes this
const STRIDE = 0.62; // of the pair's length: one snip

export function runSnip(view: HTMLElement): () => void {
  const cutline = view.querySelector<HTMLElement>(":scope > .cutline");
  const rule = cutline?.querySelector<HTMLElement>(".cutline__rule");
  if (!cutline || !rule || !view.dataset.page?.includes("Cut and paste") || !motionOn()) return () => {};
  const snip = document.createElement("div");
  snip.className = "snip";
  snip.setAttribute("aria-hidden", "true");
  const slit = document.createElement("div");
  slit.className = "snip__slit";
  snip.append(slit);
  cutline.append(snip);
  cutline.setAttribute("data-snip", "");
  let live = true;
  let scissors: Scissors | null = null;
  let noScissors = false;
  let frame = 0;
  let last = -1;

  const draw = () => {
    frame = 0;
    if (!live || cutline.offsetHeight === 0) return;
    const ruleBox = rule.getBoundingClientRect();
    const line = ruleBox.top + ruleBox.height / 2;
    const progress = clamp((window.innerHeight * START - line) / (window.innerHeight * 0.54));
    if (progress === last) return;
    last = progress;
    const box = snip.getBoundingClientRect();
    const width = box.width;
    if (progress <= 0 || progress >= 1) {
      scissors?.destroy();
      scissors = null;
      slit.style.width = progress >= 1 ? "100%" : "0";
      slit.style.top = `${line - box.top}px`;
      return;
    }
    if (!scissors && !noScissors) {
      scissors = makeScissors(clamp(width * 0.26, 150, 320));
      if (scissors) {
        scissors.canvas.className = "snip__pair";
        snip.append(scissors.canvas);
      } else noScissors = true;
    }
    if (!scissors) {
      slit.style.width = `${progress * 100}%`;
      slit.style.top = `${line - box.top}px`;
      return;
    }
    const long = scissors.long;
    const x = -long * 0.75 + progress * (width + long * 1.4);
    const phase = (x / (long * STRIDE)) * Math.PI * 2;
    const open = 0.07 + 0.46 * (0.5 + 0.5 * Math.cos(phase));
    scissors.draw(open, 0.035 * Math.sin(phase) - 0.02);
    scissors.canvas.style.transform = `translate3d(${(x - scissors.screw.x).toFixed(1)}px, ${(line - box.top - scissors.screw.y).toFixed(1)}px, 0)`;
    scissors.canvas.style.visibility = progress <= 0 || progress >= 1 ? "hidden" : "visible";
    slit.style.width = `${clamp(x + long * 0.16, 0, width)}px`;
    slit.style.top = `${line - box.top}px`;
  };
  const wake = () => {
    if (!frame && live) frame = requestAnimationFrame(draw);
  };
  const redraw = () => {
    last = -1;
    wake();
  };
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", redraw);
  const resized = new ResizeObserver(redraw);
  resized.observe(cutline);
  wake();

  return () => {
    live = false;
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", redraw);
    resized.disconnect();
    scissors?.destroy();
    snip.remove();
    cutline.removeAttribute("data-snip");
  };
}
