import { stayAt } from "./stay";
import { revealAll } from "./reveal";
import { scroller } from "./scroll";

const inWindow = (el: Element) => {
  const { top, right, bottom, left } = el.getBoundingClientRect();
  return top < innerHeight && bottom > 0 && left < innerWidth && right > 0;
};

/** Lets Tab walk the page. A part that has not come in yet cannot be focused, so the first Tab brings all
    of them in; and wherever focus lands, the page follows, down or to where a card of the sideways row stands in the middle. */
export function keyboard(root: Element) {
  const first = (event: KeyboardEvent) => {
    if (event.key !== "Tab") return;
    removeEventListener("keydown", first);
    revealAll(root);
  };
  const bring = (target: HTMLElement, tries: number) => {
    const lenis = scroller();
    if (!lenis || document.activeElement !== target) return;
    const stay = stayAt(target);
    if (stay === undefined ? inWindow(target) : Math.abs(scrollY - stay) < 4) return;
    const { top } = target.getBoundingClientRect();
    lenis.scrollTo(stay ?? scrollY + top - innerHeight * 0.4, { immediate: true, force: true });
    // What scroll moves was measured where the page was; once it has caught up, look again.
    if (tries) setTimeout(() => bring(target, tries - 1), 80);
  };
  const follow = ({ target }: Event) => {
    if (!(target instanceof HTMLElement) || !target.matches(":focus-visible") || target.closest("dialog"))
      return;
    // A frame later the browser has done what it does, and a glide under way has undone it.
    requestAnimationFrame(() => bring(target, 12));
  };
  addEventListener("keydown", first);
  root.addEventListener("focusin", follow);
  return () => {
    removeEventListener("keydown", first);
    root.removeEventListener("focusin", follow);
  };
}
