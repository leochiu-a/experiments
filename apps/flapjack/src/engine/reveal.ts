import { motionOn } from "@/lib/motion";
import { gsap, ScrollTrigger, SplitText } from "./gsap";

// How words come in. Each of these waits until it reaches the window:
//
//   data-lines  text rises line by line out of its own edge
//   data-mono   small type flips through other letters before it settles, like the boards do
//   data-rule   a line is drawn from the left
//   data-pic    a picture, brought in by the canvas (engine/gl/backstage.ts)

const NOISE = "#####$*@(0%1>";
const splits = new Set<SplitText>();
const running = new WeakMap<Element, gsap.core.Tween>();

/** Flips the text of `el` through noise to what it says, or to `next`. Its width is kept meanwhile. */
export function scramble(
  el: HTMLElement,
  { delay = 0, from = "blank", next }: { delay?: number; from?: "blank" | "noise"; next?: string } = {},
) {
  const said = next ?? el.dataset.said ?? el.textContent ?? "";
  el.dataset.said = said;
  if (!motionOn()) {
    el.textContent = said;
    return;
  }
  running.get(el)?.kill();
  const time = 0.25 + said.length * 0.005;
  const at = { noise: from === "noise" ? said.length : 0, real: 0 };
  const write = () => {
    const real = Math.floor(at.real);
    const noise = Math.max(real, Math.floor(at.noise));
    let text = said.slice(0, real);
    for (let i = real; i < noise; i++) {
      const letter = said[i];
      text +=
        letter === " "
          ? "_"
          : /[[\]()]/.test(letter)
            ? letter
            : NOISE[Math.floor(Math.random() * NOISE.length)];
    }
    el.textContent = text || " ";
  };
  write();
  const story = gsap.timeline({ delay, onUpdate: write, onComplete: () => void (el.textContent = said) });
  story.to(at, { noise: said.length, duration: time, ease: "power2.out" });
  story.to(at, { real: said.length, duration: time, ease: "power2.out" }, 0.2);
  running.set(el, story as unknown as gsap.core.Tween);
}

export function showLines(el: HTMLElement, delay = 0) {
  el.setAttribute("data-in", "");
  if (!motionOn()) return;
  const made = SplitText.create(el, {
    type: "lines",
    tag: "span",
    linesClass: "line",
    aria: /^(H\d)$/.test(el.tagName) ? "auto" : "none",
  });
  splits.add(made);
  gsap.fromTo(
    made.lines,
    {
      scale: 0.96,
      yPercent: 80,
      opacity: 0,
      clipPath: "inset(-10% -10% 110% -10%)",
      transformOrigin: "0 50%",
    },
    {
      scale: 1,
      yPercent: 0,
      opacity: 1,
      clipPath: "inset(-10% -10% -20% -10%)",
      duration: 0.85,
      ease: "expo.out",
      delay,
      stagger: { amount: 0.135 + 0.03 * made.lines.length },
      // Put back as React wrote it, so it can wrap again.
      onComplete: () => {
        made.revert();
        splits.delete(made);
      },
    },
  );
}

function show(el: HTMLElement, delay: number) {
  if (el.hasAttribute("data-in")) return;
  if (el.dataset.lines !== undefined) return showLines(el, delay);
  el.setAttribute("data-in", "");
  if (el.dataset.mono !== undefined) scramble(el, { delay });
  else if (el.dataset.rule !== undefined)
    gsap.fromTo(
      el,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.05, ease: "power4.out", delay, transformOrigin: "0 50%" },
    );
}

const PARTS = "[data-lines], [data-mono], [data-rule]";

export function reveals(root: HTMLElement, picture?: (el: Element, delay: number) => void) {
  for (const el of root.querySelectorAll<HTMLElement>(PARTS))
    ScrollTrigger.create({ trigger: el, start: "top bottom", once: true, onEnter: () => show(el, 0.12) });
  if (picture)
    for (const el of root.querySelectorAll<HTMLElement>("[data-pic]"))
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom-=40",
        once: true,
        // A strip comes in one after the other.
        onEnter: () => picture(el, Number(getComputedStyle(el).getPropertyValue("--i") || 0) * 0.06),
      });
}

/** Everything that would still come in, in at once. */
export function revealAll(root: HTMLElement) {
  for (const el of root.querySelectorAll<HTMLElement>(PARTS)) el.setAttribute("data-in", "");
}

export function dropSplits() {
  for (const made of splits) made.revert();
  splits.clear();
}

/** Small type inside a link or a button flips again when the pointer comes onto it. */
export function rollovers(root: HTMLElement) {
  const over = (event: Event) => {
    const host = (event.target as Element).closest?.("a, button");
    const label = host?.querySelector<HTMLElement>("[data-flip]");
    if (!host || !label || host.contains((event as PointerEvent).relatedTarget as Node)) return;
    scramble(label, { from: "noise" });
  };
  root.addEventListener("pointerover", over);
  return () => root.removeEventListener("pointerover", over);
}
