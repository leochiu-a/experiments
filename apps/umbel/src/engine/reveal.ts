import { gsap, ScrollTrigger, SplitText } from "./gsap";

// How things come in, once, as they reach the window.
//
//   text   its lines rise into place
//   rule   a line is drawn from left to right
//   box    up a little, and in
//   shot   a block of colour is drawn down over the place, the picture down over the block

type Kind = "text" | "rule" | "box" | "shot";
const splits = new Map<Element, SplitText>();

export function unsplitAll() {
  for (const made of splits.values()) made.revert();
  splits.clear();
}

/** Plays one part, or a group of the same kind one after the other. */
function show(els: HTMLElement[], kind: Kind, delay = 0) {
  gsap.set(els, { visibility: "visible" });
  if (kind === "rule") {
    gsap.fromTo(
      els,
      { scaleX: 0 },
      { scaleX: 1, duration: 2, delay, ease: "expo.inOut", stagger: 0.2, clearProps: "transform" },
    );
  } else if (kind === "box") {
    gsap.fromTo(
      els,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "transform,opacity",
      },
    );
  } else if (kind === "shot") {
    els.forEach((el, i) => {
      const img = el.querySelector("img");
      const at = delay + i * 0.1;
      gsap.fromTo(
        el,
        { "--block": "100%" },
        { "--block": "0%", duration: 0.7, delay: at, ease: "expo.out", clearProps: "--block" },
      );
      gsap.fromTo(
        img,
        { clipPath: "inset(0 0 100% 0)", scale: 1.12 },
        {
          clipPath: "inset(0 0 0% 0)",
          scale: 1,
          duration: 1.1,
          delay: at + 0.1,
          ease: "expo.inOut",
          clearProps: "clipPath,transform",
        },
      );
    });
  } else {
    for (const el of els) {
      const made = SplitText.create(el, { type: "lines", linesClass: "line", aria: "none" });
      splits.set(el, made);
      gsap.fromTo(
        made.lines,
        { opacity: 0, yPercent: 60 },
        {
          opacity: 1,
          yPercent: 0,
          duration: 0.9,
          delay,
          ease: "circ.out",
          stagger: 0.05,
          // Put back as it was written, so it can wrap again.
          onComplete() {
            made.revert();
            splits.delete(el);
          },
        },
      );
    }
  }
}

/** Everything under `root` marked data-reveal; what shares a data-group comes in together. */
export function revealOnScroll(root: Element) {
  const groups = new Map<string, HTMLElement[]>();
  let n = 0;
  for (const el of root.querySelectorAll<HTMLElement>("[data-reveal]")) {
    const key = `${el.dataset.reveal}|${el.dataset.group ?? n++}`;
    groups.set(key, [...(groups.get(key) ?? []), el]);
  }
  for (const [key, els] of groups) {
    const kind = key.split("|")[0] as Kind;
    const delay = Number(els[0].dataset.delay ?? 0);
    ScrollTrigger.create({
      trigger: els[0],
      start: "top 88%",
      once: true,
      onEnter: () => show(els, kind, delay),
    });
  }
}

/** What has not come in yet cannot be focused: before the first Tab everything is simply there. */
export function revealAll(root: Element) {
  root.toggleAttribute("data-shown", true);
}
