import { gsap } from "./gsap";

/** Rows that run on by themselves, faster while the page is scrolled and backwards when it goes up. */
export function rails(page: Element, velocity: () => number) {
  const rows = [...page.querySelectorAll<HTMLElement>("[data-rail]")].map((el, i) => ({
    el,
    belt: el.firstElementChild as HTMLElement,
    way: i % 2 ? -1 : 1,
    x: 0,
  }));
  if (!rows.length) return () => {};
  const seen = new Set<Element>();
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) seen[isIntersecting ? "add" : "delete"](target);
  });
  for (const { el } of rows) watch.observe(el);
  let facing = 1;
  const tick = (_: number, delta: number) => {
    if (!seen.size) return;
    const speed = velocity();
    if (Math.abs(speed) > 0.5) facing = Math.sign(speed);
    for (const row of rows) {
      if (!seen.has(row.el)) continue;
      const one = row.belt.children[0].getBoundingClientRect().width;
      row.x += (delta / 16.7) * row.way * facing * (0.6 + Math.min(12, Math.abs(speed) * 0.25));
      row.x = ((row.x % one) + one) % one;
      row.belt.style.transform = `translate3d(${row.x - one}px, 0, 0)`;
    }
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    watch.disconnect();
    for (const { belt } of rows) belt.style.transform = "";
  };
}
