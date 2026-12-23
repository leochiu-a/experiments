import { gsap } from "./gsap";
import { revealAll } from "./reveal";
import { scroller } from "./scroll";

const inWindow = (el: Element) => {
  const { top, right, bottom, left } = el.getBoundingClientRect();
  return top < innerHeight && bottom > 0 && left < innerWidth && right > 0;
};

/** Lets Tab walk the page. A part that has not come in yet cannot be focused, so the first Tab brings all
    of them in; and wherever focus lands, the page follows, down or along the sideways track. */
export function keyboard(root: Element, sideways: Map<Element, gsap.core.Tween>) {
  const first = (event: KeyboardEvent) => {
    if (event.key !== "Tab") return;
    removeEventListener("keydown", first);
    revealAll(root);
  };
  const bring = (target: HTMLElement, tries: number) => {
    const lenis = scroller();
    if (!lenis || document.activeElement !== target || inWindow(target)) return;
    lenis.scrollTo(place(target), { immediate: true, force: true });
    // What scroll moves was measured where the page was; once it has caught up, look again.
    if (tries) setTimeout(() => bring(target, tries - 1), 80);
  };
  const place = (target: HTMLElement) => {
    const { top, left } = target.getBoundingClientRect();
    const pull = [...sideways].find(([area]) => area.contains(target))?.[1];
    const trigger = pull?.scrollTrigger;
    if (!pull || !trigger) return scrollY + top - innerHeight * 0.4;
    const row = pull.targets<HTMLElement>()[0];
    const share = (left - row.getBoundingClientRect().left - innerWidth / 2) / (row.scrollWidth - innerWidth);
    const ease = gsap.parseEase("Side");
    let at = 0;
    while (at < 1 && ease(at) < share) at += 0.01;
    return trigger.start + at * (trigger.end - trigger.start);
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
