import { revealAll } from "./reveal";
import { scroller } from "./scroll";

/** Lets Tab walk the page. A part that has not come in yet cannot be focused, so the first Tab brings all of
    them in; and what gets the focus outside the window is brought to where it can be seen. */
export function keyboard(root: Element) {
  const first = (event: KeyboardEvent) => {
    if (event.key === "Tab") revealAll(root);
  };
  const bring = (target: HTMLElement, tries: number) => {
    const lenis = scroller();
    if (!lenis || document.activeElement !== target) return;
    const stay = target.closest<HTMLElement>("[data-stay]");
    const { top, bottom } = target.getBoundingClientRect();
    // On the pinned stage every link has its own stretch of the page.
    const goal = stay ? Number(stay.dataset.stay) : scrollY + top - innerHeight * 0.4;
    if (stay ? Math.abs(scrollY - goal) < 4 : top > 90 && bottom < innerHeight - 20) return;
    lenis.scrollTo(goal, { immediate: true, force: true });
    if (tries) setTimeout(() => bring(target, tries - 1), 80);
  };
  const follow = ({ target }: Event) => {
    if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
    // A frame later the browser has done what it does, and a glide under way has undone it.
    requestAnimationFrame(() => bring(target, 6));
  };
  addEventListener("keydown", first);
  root.addEventListener("focusin", follow);
  return () => {
    removeEventListener("keydown", first);
    root.removeEventListener("focusin", follow);
  };
}
