import { isWide, motionOn } from "@/lib/motion";
import { FAST, gsap, MID } from "./gsap";
import { conceal, hide, partsOf, show } from "./reveal";

// A slider is one or more stacks that turn together: words in one, the picture in another. Pictures lie
// on one another and are wiped in; words leave first and then come. `data-every` makes it turn by itself
// while it is in view, until the reader has used it. `data-slider="wide"` is a row to swipe on a phone.

export function sliders(root: Element) {
  const undo = [...root.querySelectorAll<HTMLElement>("[data-slider]")].map((box) =>
    box.dataset.slider === "wide" && !isWide() ? () => {} : slider(box),
  );
  return () => undo.forEach((fn) => fn());
}

function slider(box: HTMLElement) {
  const stacks = [...box.querySelectorAll<HTMLElement>("[data-stack]")].map(
    (el) => [...el.children] as HTMLElement[],
  );
  const count = stacks[0].length;
  const now = box.querySelector("[data-now]");
  const clock = box.querySelector("[data-slide-clock]");
  let at = 0;
  let turn = 0;
  let waiting: gsap.core.Tween | undefined;

  const lay = () => {
    for (const items of stacks)
      items.forEach((item, i) => {
        item.style.visibility = i === at ? "visible" : "hidden";
        item.style.zIndex = i === at ? "1" : "0";
        item.inert = i !== at;
      });
    if (now) now.textContent = `${at + 1}`;
  };
  const go = async (to: number) => {
    if (to === at) return;
    const old = at;
    at = to;
    const mine = ++turn;
    if (!motionOn()) return lay();
    for (const items of stacks)
      items.forEach((item, i) => i !== old && i !== to && (item.style.visibility = "hidden"));
    const pairs = stacks.map((items) => [items[old], items[to]] as const);
    const words = pairs.filter(([, next]) => !next.matches("[data-part=slide]"));
    for (const [last, next] of pairs) {
      last.style.zIndex = "0";
      next.style.zIndex = "1";
      next.style.visibility = "visible";
      const parts = partsOf(next, "data-part");
      if (next.matches("[data-part=slide]")) show(parts);
      else {
        conceal(parts);
        hide(partsOf(last, "data-part"));
      }
    }
    if (now) now.textContent = `${at + 1}`;
    await gsap.to({}, { duration: FAST });
    if (mine !== turn) return;
    for (const [last, next] of words) {
      last.style.visibility = "hidden";
      show(partsOf(next, "data-part"));
    }
    await gsap.to({}, { duration: MID });
    if (mine === turn) lay();
  };
  const byHand = (by: number) => {
    waiting?.kill();
    waiting = undefined;
    gsap.set(clock, { strokeDashoffset: 0 });
    void go((at + by + count) % count);
  };
  const click = (event: Event) => {
    const target = event.target as Element;
    if (target.closest("[data-prev]")) byHand(-1);
    if (target.closest("[data-next]")) byHand(1);
  };
  let start: { x: number; y: number } | undefined;
  const down = (event: PointerEvent) => {
    start = { x: event.clientX, y: event.clientY };
  };
  const up = (event: PointerEvent) => {
    if (!start) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) > 40 && Math.abs(x) > 1.5 * Math.abs(event.clientY - start.y)) byHand(x < 0 ? 1 : -1);
    start = undefined;
  };

  lay();
  box.style.touchAction = "pan-y";
  box.addEventListener("click", click);
  box.addEventListener("pointerdown", down);
  box.addEventListener("pointerup", up);
  let view: IntersectionObserver | undefined;
  if (motionOn() && box.dataset.every) {
    waiting = gsap.fromTo(
      clock,
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        duration: Number(box.dataset.every),
        ease: "none",
        repeat: -1,
        paused: true,
        onRepeat: () => void go((at + 1) % count),
      },
    );
    view = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? waiting?.play() : waiting?.pause()),
      {
        threshold: 0.2,
      },
    );
    view.observe(box);
  }
  return () => {
    turn++;
    view?.disconnect();
    waiting?.kill();
    box.removeEventListener("click", click);
    box.removeEventListener("pointerdown", down);
    box.removeEventListener("pointerup", up);
  };
}
