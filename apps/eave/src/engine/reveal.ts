import { isWide, motionOn } from "@/lib/motion";
import { FAST, gsap, ScrollTrigger, SLOW, SplitText } from "./gsap";

// How things come in and go. `data-reveal` parts come in once, as they reach the window;
// `data-part` ones wait for whatever they are a part of: a tab, a dialog, the end of the page.
//
//   script  a written word: letters fall over from the right
//   head    a heading: letters turn to face the reader
//   text    lines rise from behind their own edge
//   box     anything else: up a little, and in
//   line    a rule is drawn downwards
//   slide   a picture is wiped in from the right, its image settling inside the frame

type Kind = "script" | "head" | "text" | "box" | "line" | "slide";
const KINDS: Kind[] = ["script", "head", "text", "box", "line", "slide"];
const STAGGER = 0.1;

const splits = new Map<Element, SplitText>();

function split(el: HTMLElement, kind: Kind) {
  const old = splits.get(el);
  if (old) return old;
  const lines = kind === "text";
  const made = SplitText.create(el, {
    type: lines ? "lines" : "words,chars",
    mask: lines ? "lines" : undefined,
    linesClass: "line",
    tag: "span",
    // A heading keeps its words as its label. Elsewhere a label is not allowed, and the letters,
    // with no space between them, still read as words.
    aria: !lines && /^H\d$/.test(el.tagName) ? "auto" : "none",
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
export function partsOf(root: Element, attribute: "data-reveal" | "data-part"): Parts {
  const found = [...root.querySelectorAll<HTMLElement>(`[${attribute}]`)];
  if (root.hasAttribute(attribute)) found.unshift(root as HTMLElement);
  return KINDS.map((kind) => ({
    kind,
    els: found.filter((el) => el.getAttribute(attribute) === kind),
  })).filter(({ els }) => els.length);
}

const seen = (els: HTMLElement[]) => gsap.set(els, { visibility: "visible" });

export function show(parts: Parts, delay = 0) {
  if (!motionOn()) return;
  for (const { els, kind } of parts) {
    seen(els);
    const base = { duration: SLOW, delay, ease: "Out", overwrite: true } as const;
    if (kind === "box") {
      gsap.fromTo(
        els,
        { opacity: 0, y: isWide() ? "3.333vw" : "11.54vw" },
        { ...base, opacity: 1, y: 0, stagger: STAGGER, clearProps: "transform" },
      );
    } else if (kind === "line") {
      gsap.fromTo(
        els,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { ...base, clipPath: "inset(0% 0% 0% 0%)", stagger: STAGGER },
      );
    } else if (kind === "slide") {
      const wipe = { ...base, ease: "InOut" };
      gsap.fromTo(
        els,
        { clipPath: "polygon(100% 0%, 100% 0%, 101% 100%, 125% 100%)" },
        { ...wipe, clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", clearProps: "clipPath" },
      );
      gsap.fromTo(
        els.map((el) => el.firstElementChild),
        { scale: 1.5, xPercent: 25 },
        { ...wipe, scale: 1, xPercent: 0 },
      );
    } else {
      els.forEach((el, i) => {
        const made = split(el, kind);
        const letters = { ...base, delay: delay + i * STAGGER, onComplete: () => unsplit(el) };
        if (kind === "script")
          gsap.fromTo(
            made.chars,
            { opacity: 0, rotateX: 90, x: "10vw", transformOrigin: "center bottom" },
            { ...letters, opacity: 1, rotateX: 0, x: 0, stagger: STAGGER },
          );
        else if (kind === "head")
          gsap.fromTo(
            made.chars,
            { opacity: 0, yPercent: 50, rotateY: 90 },
            { ...letters, opacity: 1, yPercent: 0, rotateY: 0, stagger: STAGGER / 2 },
          );
        else gsap.fromTo(made.lines, { yPercent: 115 }, { ...letters, yPercent: 0, stagger: STAGGER });
      });
    }
  }
}

export function hide(parts: Parts) {
  if (!motionOn()) return;
  for (const { els, kind } of parts) {
    const base = { duration: FAST, ease: "In", overwrite: true } as const;
    if (kind === "box") {
      gsap.to(els, { ...base, opacity: 0, stagger: STAGGER / 2 });
    } else if (kind === "line") {
      gsap.to(els, { ...base, clipPath: "inset(100% 0% 0% 0%)", stagger: STAGGER / 2 });
    } else if (kind === "slide") {
      const wipe = { ...base, duration: SLOW, ease: "InOut" };
      gsap.fromTo(
        els,
        { clipPath: "polygon(0% 0%, 100% 0%, 125% 100%, 0% 100%)" },
        { ...wipe, clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" },
      );
      gsap.to(
        els.map((el) => el.firstElementChild),
        { ...wipe, scale: 1.5, xPercent: -25 },
      );
    } else {
      for (const el of els) {
        if (getComputedStyle(el).visibility === "hidden") continue;
        const made = split(el, kind);
        if (kind === "script")
          gsap.to(made.chars, {
            ...base,
            opacity: 0,
            rotateX: -90,
            x: "-10vw",
            transformOrigin: "center top",
            stagger: STAGGER / 2,
          });
        else if (kind === "head")
          gsap.to(made.chars, { ...base, opacity: 0, yPercent: -50, rotateY: -90, stagger: STAGGER / 4 });
        else gsap.to(made.lines, { ...base, yPercent: -115, stagger: STAGGER / 2 });
      }
    }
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

const inWindow = (el: Element) => {
  const { top, bottom } = el.getBoundingClientRect();
  return top < innerHeight && bottom > 0;
};

/** Hides what the reader can see, for leaving the page. */
export function hideVisible(root: Element) {
  for (const attribute of ["data-reveal", "data-part"] as const)
    hide(partsOf(root, attribute).map(({ kind, els }) => ({ kind, els: els.filter(inWindow) })));
}

/** Everything that would still come in, in at once. */
export function revealAll(root: Element) {
  gsap.set(root.querySelectorAll("[data-reveal]"), { visibility: "visible" });
}

/** Brings each `data-reveal` part in as it reaches the window: from below, or from the right for
    those on a track that a tween pulls sideways. */
export function revealOnScroll(root: Element, sideways: Map<Element, gsap.core.Tween>) {
  const parts = partsOf(root, "data-reveal");
  for (const { els, kind } of parts) {
    for (const el of els) {
      // Already in, before the window changed its layout.
      if (el.style.visibility === "visible") continue;
      const track = [...sideways.keys()].find((area) => area.contains(el));
      ScrollTrigger.create({
        trigger: kind === "script" ? el.parentElement : el,
        start: track ? "left bottom" : "top bottom",
        containerAnimation: track && sideways.get(track),
        once: true,
        onEnter: () => {
          if (el.style.visibility === "visible") return;
          // A slide that is not up yet is brought in by its slider.
          if (el.closest<HTMLElement>("[data-slide=item]:not(:first-child)")?.offsetParent === null) return;
          show([{ kind, els: [el] }], 0.3);
        },
      });
    }
  }
}
