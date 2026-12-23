import { gsap, SplitText } from "./gsap";

/** The first words, line by line from above. */
export function opening(page: Element) {
  const title = page.querySelector<HTMLElement>("[data-opening]");
  if (!title) return;
  const split = SplitText.create(title, { type: "lines", linesClass: "line", aria: "none" });
  gsap.set(title, { visibility: "visible" });
  gsap.fromTo(
    split.lines,
    { opacity: 0, yPercent: -100 },
    {
      opacity: 1,
      yPercent: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "circ.out",
      onComplete: () => void split.revert(),
    },
  );
}

/** Five photographs on one stage: each is drawn up over the last by scrolling, and half way through the
    words change. */
export function collections(page: Element) {
  const section = page.querySelector<HTMLElement>("[data-collections]");
  if (!section) return () => {};
  const shots = [...section.querySelectorAll<HTMLElement>("[data-shot]")];
  const words = [...section.querySelectorAll<HTMLElement>("[data-words]")];
  const line = section.querySelector("[data-progress]");
  const last = shots.length - 1;
  const splits = words.map((el) =>
    SplitText.create(el.querySelector("[data-line]"), { type: "words", aria: "none" }),
  );
  let on = -1;

  const change = (next: number) => {
    if (next === on) return;
    const first = on < 0;
    on = next;
    words.forEach((el, i) => {
      if (i === next) return;
      gsap.killTweensOf(el);
      gsap.to(el, { autoAlpha: 0, duration: 0.25, overwrite: true });
    });
    const el = words[next];
    const wait = first ? 0 : 0.25;
    const part = (name: string) => el.querySelector(`[data-${name}]`);
    gsap.killTweensOf(el);
    gsap.set(el, { autoAlpha: 1, delay: wait });
    gsap.fromTo(
      part("number"),
      { yPercent: -100, scaleY: 1.5, opacity: 0 },
      { yPercent: 0, scaleY: 1, opacity: 1, duration: 0.7, delay: wait, ease: "expo.out", overwrite: true },
    );
    gsap.fromTo(
      part("tag"),
      { opacity: 0, scale: 0.6 },
      { opacity: 1, scale: 1, duration: 0.4, delay: wait, ease: "back.out(1.6)", overwrite: true },
    );
    gsap.fromTo(
      splits[next].words,
      { opacity: 0, yPercent: 20 },
      {
        opacity: 1,
        yPercent: 0,
        duration: 0.8,
        delay: wait,
        stagger: 0.02,
        ease: "power2.out",
        overwrite: true,
      },
    );
    gsap.fromTo(
      part("button"),
      { opacity: 0, yPercent: 35 },
      { opacity: 1, yPercent: 0, duration: 0.5, delay: wait + 0.3, ease: "power2.out", overwrite: true },
    );
    gsap.fromTo(
      part("booklet"),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.3, delay: wait + 0.2, overwrite: true },
    );
  };

  const timeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: ({ progress }) => change(Math.round(progress * last)),
      onRefresh: ({ start, end }) =>
        words.forEach((el, i) => {
          el.dataset.stay = String(Math.round(start + ((end - start) * i) / last));
        }),
    },
  });
  // One unit of the timeline is one photograph; nothing may run past the last, or all of it is squeezed.
  shots.forEach((shot, i) => {
    const img = shot.querySelector("img");
    if (i)
      timeline.fromTo(
        shot,
        { clipPath: "inset(100% 0 0 0)" },
        { clipPath: "inset(0% 0 0 0)", duration: Math.min(1.3, last - i + 1.15) },
        i - 1.15,
      );
    const from = Math.max(0, i - 1);
    timeline.fromTo(img, { yPercent: 0 }, { yPercent: -12, duration: Math.min(last, i + 1) - from }, from);
  });
  timeline.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: last }, 0);
  change(0);
  return () => splits.forEach((s) => s.revert());
}

/** The dark sheet that comes down behind the snail's words. */
export function sheet(page: Element) {
  const el = page.querySelector("[data-sheet]");
  if (!el) return;
  gsap.fromTo(
    el,
    { scaleY: 0 },
    {
      scaleY: 1,
      duration: 0.7,
      ease: "power2.inOut",
      scrollTrigger: { trigger: el.parentElement, start: "top 85%", once: true },
    },
  );
}

/** Names of the collections: pointing at one opens its picture and leafs through what is in it. */
export function overview(page: Element) {
  const undo: (() => void)[] = [];
  for (const row of page.querySelectorAll<HTMLElement>("[data-row]")) {
    const slides = [...row.querySelectorAll<HTMLElement>("[data-slide]")];
    let at = 0;
    const flick = () => {
      slides[at].hidden = true;
      at = (at + 1) % slides.length;
      slides[at].hidden = false;
    };
    let timer = 0;
    let begin = 0;
    const enter = () => {
      if (row.hasAttribute("data-open")) return;
      begin = window.setTimeout(() => {
        row.toggleAttribute("data-open", true);
        timer = window.setInterval(flick, 160);
      }, 180);
    };
    const leave = () => {
      clearTimeout(begin);
      clearInterval(timer);
      row.toggleAttribute("data-open", false);
    };
    row.addEventListener("pointerenter", enter);
    row.addEventListener("pointerleave", leave);
    row.addEventListener("focusin", enter);
    row.addEventListener("focusout", leave);
    undo.push(() => {
      leave();
      row.removeEventListener("pointerenter", enter);
      row.removeEventListener("pointerleave", leave);
      row.removeEventListener("focusin", enter);
      row.removeEventListener("focusout", leave);
    });
  }
  return () => undo.forEach((off) => off());
}
