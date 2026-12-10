// Keeps the reader on the same line across a layout change that adds or removes height above or
// inside what they are reading (motion switched off collapses the flight gap; no WebGL removes it).
import { jumpTo } from "./smooth-scroll";

const ANCHORS = "main > section, main > footer";

export function keepLine(change: () => void) {
  const anchors = [...document.querySelectorAll<HTMLElement>(ANCHORS)];
  const anchor = anchors.find((element) => element.getBoundingClientRect().bottom > 0);
  const into = anchor ? -anchor.getBoundingClientRect().top : 0;
  change();
  if (!anchor) return;
  const box = anchor.getBoundingClientRect();
  // Same distance into the section, unless the section got shorter than that.
  const offset = Math.min(into, Math.max(0, box.height - window.innerHeight));
  jumpTo(Math.max(0, window.scrollY + box.top + offset));
}
