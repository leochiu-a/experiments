// Keeps the reader on the same line across a layout change that adds or removes height above or
// inside what they are reading: motion switched off collapses a scene gap, a scene without WebGL
// removes its spacer, fonts swap. Wrap the change: keepLine(() => root.setAttribute(...)).
import { jumpTo } from "./smooth-scroll";

export function keepLine(change: () => void, anchors = "main > section, main > footer") {
  const sections = [...document.querySelectorAll<HTMLElement>(anchors)];
  const anchor = sections.find((element) => element.getBoundingClientRect().bottom > 0);
  const into = anchor ? -anchor.getBoundingClientRect().top : 0;
  change();
  if (!anchor) return;
  const box = anchor.getBoundingClientRect();
  // Same distance into the section, unless the section got shorter than that.
  const offset = Math.min(into, Math.max(0, box.height - window.innerHeight));
  jumpTo(Math.max(0, window.scrollY + box.top + offset));
}
