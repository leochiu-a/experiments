import { gsap, ScrollTrigger, SplitText } from "./gsap";

/** Text comes in line by line. Each line is split off, played when it is reached, and the text is put back whole. */
export function words(page: HTMLElement, sideways?: gsap.core.Tween) {
  const across = page.querySelector("[data-row]");
  for (const el of page.querySelectorAll<HTMLElement>("[data-marker], [data-swell]")) {
    const swell = "swell" in el.dataset;
    const split = SplitText.create(el, { type: "lines", linesClass: "line" });
    const row = sideways && across?.contains(el);
    const lines = split.lines as HTMLElement[];
    const timeline = gsap.timeline({ paused: true, onComplete: () => split.revert() });
    lines.forEach((line, i) => {
      if (swell) swelling(timeline, line, i * 0.1);
      else marking(timeline, line, i * 0.13);
    });
    ScrollTrigger.create({
      trigger: el,
      ...(row ? { containerAnimation: sideways, start: "left 94%" } : { start: "top 88%" }),
      once: true,
      onEnter: () => timeline.play(),
    });
  }
}

/** A marker is drawn over the line, and the words stand where it lifts. */
function marking(timeline: gsap.core.Timeline, line: HTMLElement, at: number) {
  const ink = document.createElement("i");
  ink.className = "marker";
  line.append(ink);
  gsap.set(line, { position: "relative", clipPath: "inset(-10% 100% -10% -1%)" });
  timeline
    .to(line, { clipPath: "inset(-10% -1% -10% -1%)", duration: 0.55, ease: "power2.out" }, at)
    .to(ink, { scaleX: 0, duration: 0.6, ease: "power2.inOut" }, at + 0.28);
}

/** The line is seen through an oval that opens downwards while the words sink into place. */
function swelling(timeline: gsap.core.Timeline, line: HTMLElement, at: number) {
  gsap.set(line, { clipPath: "ellipse(25% 0% at 50% 0%)", yPercent: -30 });
  timeline.to(
    line,
    { clipPath: "ellipse(110% 170% at 50% 0%)", yPercent: 0, duration: 1.1, ease: "power3.out" },
    at,
  );
}
