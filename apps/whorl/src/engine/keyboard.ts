import type Lenis from "lenis";

/** Where Tab lands the page follows at once, also while a glide is under way. */
export function keyboard(page: HTMLElement, lenis: Lenis) {
  const follow = ({ target }: FocusEvent) => {
    if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
    // The first screen's button goes with the first scroll, and the focus would go with it.
    if (target.closest("[data-hero]")) return;
    // A frame later the browser has done what it does.
    requestAnimationFrame(() => {
      const { top, bottom } = target.getBoundingClientRect();
      if (top > 90 && bottom < innerHeight - 90) return;
      lenis.scrollTo(scrollY + top - innerHeight * 0.4, { immediate: true, force: true });
    });
  };
  page.addEventListener("focusin", follow);
  return () => page.removeEventListener("focusin", follow);
}
