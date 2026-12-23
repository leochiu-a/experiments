import { motionOn } from "@/lib/motion";
import { FAST, gsap, ScrollTrigger, SLOW, SplitText } from "./gsap";

// How things come in and go. `data-reveal` parts come in once, as they reach the window; `data-part` ones
// wait for whatever they are a part of: a tab, a dialog, the opening.
//
//   head   a heading: its words drop in from above and below, out of order, growing to size
//   text   lines rise into place
//   box    anything else: up a little, and in
//   rule   a line is drawn from left to right, or downwards when it stands
//   slide  a picture is wiped in from the right while it settles inside its frame

type Kind = "head" | "text" | "box" | "rule" | "slide";
const KINDS: Kind[] = ["head", "text", "box", "rule", "slide"];
const splits = new Map<Element, SplitText>();
// From above and below by turns, so a heading never comes in as one block.
const drop = (i: number) => [-150, 75, -75, 150][i % 4];

function split(el: HTMLElement, kind: Kind) {
  const old = splits.get(el);
  if (old) return old;
  const made = SplitText.create(el, {
    type: kind === "text" ? "lines" : "words",
    linesClass: "line",
    tag: "span",
    aria: "none",
  });
  splits.set(el, made);
  return made;
}

/** Puts the text back the way React wrote it, so it can wrap again. */
function unsplit(el: Element) {
  splits.get(el)?.revert();
  splits.delete(el);
}

export function unsplitAll() {
  for (const made of splits.values()) made.revert();
  splits.clear();
}

type Parts = { els: HTMLElement[]; kind: Kind }[];

/** The parts under `root` with this attribute, by kind. */
export function partsOf(root: Element, attribute: "data-reveal" | "data-part" | "data-hero-part"): Parts {
  const found = [...root.querySelectorAll<HTMLElement>(`[${attribute}]`)];
  if (root.hasAttribute(attribute)) found.unshift(root as HTMLElement);
  return KINDS.map((kind) => ({
    kind,
    els: found.filter((el) => el.getAttribute(attribute) === kind),
  })).filter(({ els }) => els.length);
}

export function show(parts: Parts, delay = 0) {
  if (!motionOn()) return;
  for (const { els, kind } of parts) {
    gsap.set(els, { visibility: "visible" });
    const base = { duration: SLOW, delay, ease: "Out", overwrite: true } as const;
    if (kind === "box") {
      gsap.fromTo(
        els,
        { opacity: 0, y: 40 },
        { ...base, opacity: 1, y: 0, stagger: 0.1, clearProps: "transform" },
      );
    } else if (kind === "rule") {
      for (const el of els)
        gsap.fromTo(
          el,
          { clipPath: el.offsetHeight > el.offsetWidth ? "inset(0% 0% 100% 0%)" : "inset(0% 100% 0% 0%)" },
          { ...base, clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" },
        );
    } else if (kind === "slide") {
      const wipe = { ...base, ease: "InOut" };
      gsap.fromTo(
        els,
        { clipPath: "inset(0% 0% 0% 100%)" },
        { ...wipe, clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" },
      );
      gsap.fromTo(
        els.map((el) => el.firstElementChild),
        { scale: 1.5, xPercent: 20 },
        { ...wipe, scale: 1, xPercent: 0, clearProps: "transform" },
      );
    } else {
      els.forEach((el, i) => {
        const made = split(el, kind);
        const to = { ...base, delay: delay + i * 0.1, onComplete: () => unsplit(el) };
        if (kind === "head")
          gsap.fromTo(
            made.words,
            { opacity: 0, scale: 0, yPercent: drop },
            { ...to, opacity: 1, scale: 1, yPercent: 0, stagger: { each: 0.025, from: "random" } },
          );
        else
          gsap.fromTo(
            made.lines,
            { opacity: 0, yPercent: 250 },
            { ...to, opacity: 1, yPercent: 0, stagger: 0.05 },
          );
      });
    }
  }
}

export function hide(parts: Parts) {
  if (!motionOn()) return;
  for (const { els, kind } of parts) {
    const base = { duration: FAST, ease: "In", overwrite: true } as const;
    if (kind === "slide")
      gsap.to(els, { ...base, duration: SLOW, ease: "InOut", clipPath: "inset(0% 100% 0% 0%)" });
    else if (kind === "head")
      for (const el of els)
        gsap.to(split(el, kind).words, {
          ...base,
          opacity: 0,
          scale: 0,
          yPercent: drop,
          stagger: { each: 0.0125, from: "random" },
        });
    else gsap.to(els, { ...base, opacity: 0, stagger: 0.02 });
  }
}

/** Takes parts away at once, before they are shown again. */
export function conceal(parts: Parts) {
  if (!motionOn()) return;
  gsap.set(
    parts.flatMap(({ els }) => els),
    { visibility: "hidden" },
  );
}

/** Everything that would still come in, in at once: for a reader who walks the page with Tab. */
export function revealAll(root: Element) {
  gsap.set(root.querySelectorAll("[data-reveal]"), { visibility: "visible" });
}

/** Brings each `data-reveal` part in as it reaches the window. */
export function revealOnScroll(root: Element) {
  for (const { els, kind } of partsOf(root, "data-reveal"))
    for (const el of els) {
      // Already in, before the window changed its layout.
      if (el.style.visibility === "visible") continue;
      ScrollTrigger.create({
        trigger: el,
        start: "top 96%",
        once: true,
        onEnter: () => {
          if (el.style.visibility !== "visible") show([{ kind, els: [el] }], 0.1);
        },
      });
    }
}

/** A long sentence that is read out by scrolling: its letters fill one after another. */
export function readOut(root: Element) {
  for (const el of root.querySelectorAll<HTMLElement>("[data-lead]")) {
    const made = split(el, "head");
    // Words first, so that lines still break between them; then letters.
    const letters = SplitText.create(made.words, { type: "chars", tag: "span", aria: "none" });
    gsap.fromTo(
      letters.chars,
      { opacity: 0.12 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 50%", scrub: true },
      },
    );
  }
}
