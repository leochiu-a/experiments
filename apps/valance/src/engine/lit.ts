import { gsap, ScrollTrigger, SplitText } from "./gsap";

// Text that is set letter by letter as the page moves, with a lamp at the letter being set.

const HEAD = 5;

/** Splits a text and returns how to show it: the first `come` letters are there, the first `gone` have left. */
export function letters(el: HTMLElement) {
  const split = SplitText.create(el, { type: "words,chars", tag: "span" });
  const chars = split.chars as HTMLElement[];
  const state = new Uint8Array(chars.length);
  const names = ["", "set", "lamp", "gone"];
  el.dataset.split = "";
  const show = (come: number, gone = 0) => {
    const [a, b] = [come * (chars.length + HEAD), gone * (chars.length + 1)];
    chars.forEach((char, i) => {
      const next = i < b ? 3 : i < a - HEAD ? 1 : i < a ? 2 : 0;
      if (next === state[i]) return;
      if (names[state[i]]) char.classList.remove(names[state[i]]);
      if (names[next]) char.classList.add(names[next]);
      state[i] = next;
    });
  };
  const stop = () => {
    delete el.dataset.split;
    split.revert();
  };
  return { show, stop };
}

/** Every text marked `data-lit` is set while it crosses the lower half of the window. */
export function lit(page: HTMLElement) {
  const stops = [...page.querySelectorAll<HTMLElement>("[data-lit]")].map((el) => {
    const { show, stop } = letters(el);
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      end: el.dataset.lit === "long" ? "bottom 52%" : "bottom 58%",
      onUpdate: ({ progress }) => show(progress),
      onRefresh: ({ progress }) => show(progress),
    });
    return () => {
      trigger.kill();
      stop();
    };
  });
  return () => {
    for (const stop of stops) stop();
  };
}

/** Headlines and cards that rise once when they are reached. */
export function rise(page: HTMLElement) {
  const hidden = [...page.querySelectorAll<HTMLElement>("[data-rise]")];
  gsap.set(hidden, { y: 44, opacity: 0 });
  const watch = new IntersectionObserver(
    (entries) => {
      let i = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        watch.unobserve(target);
        gsap.to(target, {
          y: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.07 * i++,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  for (const el of hidden) watch.observe(el);
  return () => {
    watch.disconnect();
    gsap.killTweensOf(hidden);
    gsap.set(hidden, { clearProps: "transform,opacity" });
  };
}
