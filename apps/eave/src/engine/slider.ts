import { motionOn } from "@/lib/motion";
import { FAST, gsap, MID, ScrollTrigger } from "./gsap";
import { conceal, hide, partsOf, show } from "./reveal";

// Slides that lie on one another. A slide leaves letter by letter while the next picture is wiped in,
// then its words come. It turns by itself every six seconds while it is in view, unless the reader is
// on it, and stops doing so once they have used it.

const EVERY = 6;

export function sliders(root: Element) {
  const undo = [...root.querySelectorAll<HTMLElement>("[data-slider]")].map(slider);
  return () => undo.forEach((fn) => fn());
}

function slider(box: HTMLElement) {
  const items = [...box.querySelectorAll<HTMLElement>("[data-slide=item]")];
  const part = (name: string) => box.querySelector<HTMLElement>(`[data-slide=${name}]`);
  const time = part("time");
  let at = 0;
  let busy = false;
  let waiting: gsap.core.Tween | undefined;

  const label = () => {
    const now = part("now");
    const then = part("then");
    if (now) now.textContent = `${at + 1}`;
    if (then) then.textContent = `${((at + 1) % items.length) + 1}`;
    items.forEach((item, i) => item.setAttribute("aria-hidden", `${i !== at}`));
  };

  const go = async (to: number) => {
    if (busy || to === at) return;
    const [old, next] = [items[at], items[to]];
    at = to;
    label();
    if (!motionOn()) {
      old.style.display = "none";
      next.style.display = "block";
      return;
    }
    busy = true;
    const parts = partsOf(next, "data-reveal");
    const pictures = parts.filter(({ kind }) => kind === "slide");
    const words = parts.filter(({ kind }) => kind !== "slide");
    Object.assign(next.style, { display: "block", position: "relative", zIndex: "1" });
    Object.assign(old.style, { display: "block", position: "absolute", inset: "0 0 auto", zIndex: "0" });
    conceal(parts);
    hide(partsOf(old, "data-reveal"));
    show(pictures);
    await gsap.to({}, { duration: MID });
    show(words);
    await gsap.to({}, { duration: FAST });
    old.style.display = "none";
    busy = false;
    ScrollTrigger.refresh(true);
  };
  const step = (by: number) => go((at + by + items.length) % items.length);

  const byHand = (by: number) => {
    waiting?.kill();
    waiting = undefined;
    gsap.set(time, { scaleX: 1 });
    void step(by);
  };
  const prev = () => byHand(-1);
  const next = () => byHand(1);

  let start: { x: number; y: number } | undefined;
  const down = (event: PointerEvent) => {
    start = event.pointerType === "mouse" ? undefined : { x: event.clientX, y: event.clientY };
  };
  const up = (event: PointerEvent) => {
    if (!start) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) > 40 && Math.abs(x) > 1.5 * Math.abs(event.clientY - start.y)) byHand(x < 0 ? 1 : -1);
    start = undefined;
  };
  const still = () => waiting?.pause();
  const again = () => waiting?.play();

  label();
  box.style.touchAction = "pan-y";
  part("prev")?.addEventListener("click", prev);
  part("next")?.addEventListener("click", next);
  box.addEventListener("pointerdown", down);
  box.addEventListener("pointerup", up);
  box.addEventListener("focusin", still);
  box.addEventListener("focusout", again);

  if (motionOn())
    waiting = gsap.fromTo(
      time,
      { scaleX: 0 },
      { scaleX: 1, duration: EVERY, ease: "none", repeat: -1, paused: true, onRepeat: () => void step(1) },
    );
  const view = new IntersectionObserver(([entry]) => (entry.isIntersecting ? again() : still()), {
    threshold: 0.2,
  });
  view.observe(box);

  return () => {
    view.disconnect();
    waiting?.kill();
    part("prev")?.removeEventListener("click", prev);
    part("next")?.removeEventListener("click", next);
    box.removeEventListener("pointerdown", down);
    box.removeEventListener("pointerup", up);
    box.removeEventListener("focusin", still);
    box.removeEventListener("focusout", again);
  };
}
