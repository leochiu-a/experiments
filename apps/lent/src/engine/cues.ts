import { ease } from "@/lib/math";
import type { Box } from "./crowd";

const EDGE = 0.2;

/** Everything in a scene with data-cue="from to" fades in and out at those windows. Returns what has to stay clear. */
export function cues(scene: HTMLElement) {
  const list = [...scene.querySelectorAll<HTMLElement>("[data-cue]")].map((el) => {
    const [from, to] = el.dataset.cue!.split(" ").map(Number);
    return { el, from, to, seen: -1 };
  });
  const keep = [...scene.querySelectorAll<HTMLElement>("[data-clear]")].map((el) => ({
    el,
    cue: list.find((cue) => cue.el === el || cue.el.contains(el)),
  }));
  return {
    show(u: number) {
      for (const cue of list) {
        const come = ease(cue.from, cue.from + EDGE, u);
        const go = ease(cue.to, cue.to + EDGE, u);
        const seen = come * (1 - go);
        if (seen === cue.seen) continue;
        cue.seen = seen;
        cue.el.style.opacity = String(seen);
        cue.el.style.transform = `translateY(${((1 - come) * 18 - go * 18).toFixed(1)}px)`;
        cue.el.toggleAttribute("data-out", seen < 0.05);
      }
    },
    clear: (): Box[] =>
      keep.flatMap(({ el, cue }) => {
        const seen = cue ? cue.seen : 1;
        if (seen < 0.02) return [];
        const { left, right, top, bottom } = el.getBoundingClientRect();
        return right > left
          ? [{ left: left - 14, right: right + 14, top: top - 10, bottom: bottom + 10, seen }]
          : [];
      }),
    stop() {
      for (const { el } of list) {
        el.removeAttribute("style");
        el.removeAttribute("data-out");
      }
    },
  };
}
