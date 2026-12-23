import { isWide, motionOn } from "@/lib/motion";
import { Flip, gsap, Observer, ScrollTrigger } from "./gsap";
import { scramble } from "./reveal";

// The list of work. On a wide screen a row opens where it is: its text and buttons come out, and every
// picture of its strip flies to its place in a row four times as tall, which can be dragged. On a
// narrow one the strips are always there to swipe, and the row is a link.

export function cases(root: HTMLElement, wake: (seconds?: number) => void) {
  const list = root.querySelector<HTMLElement>("[data-cases]");
  if (!list) return () => {};
  const undo: (() => void)[] = [];
  const rows = [...list.querySelectorAll<HTMLElement>("[data-case]")];
  let settle = 0;

  for (const row of rows) {
    const button = row.querySelector<HTMLButtonElement>("[data-case-toggle]")!;
    const strip = row.querySelector<HTMLElement>("[data-strip]")!;
    const body = row.querySelector<HTMLElement>("[data-case-body]")!;
    const word = row.querySelector<HTMLElement>("[data-case-word]")!;
    const items = [...strip.children] as HTMLElement[];
    const extra = body.querySelectorAll<HTMLElement>("[data-case-extra]");
    let x = 0;
    let drag: Observer | undefined;
    const slide = gsap.quickTo(strip, "x", { duration: 0.75, ease: "power4.out", onUpdate: () => wake() });
    const move = (by: number) => {
      const room = strip.scrollWidth - strip.clientWidth + 80;
      x = Math.max(-Math.max(0, room), Math.min(0, x + by));
      if (motionOn()) slide(x);
      else gsap.set(strip, { x });
    };
    const isOpen = () => row.hasAttribute("data-open");

    const toggle = (open: boolean) => {
      if (open === isOpen() || !isWide()) return;
      const state = Flip.getState(items);
      const from = body.offsetHeight;
      row.toggleAttribute("data-open", open);
      button.setAttribute("aria-expanded", String(open));
      row.querySelector<HTMLElement>("[data-case-more]")!.inert = !open;
      x = 0;
      slide.tween.pause();
      gsap.set(strip, { x: 0 });
      drag?.kill();
      drag = open
        ? Observer.create({
            target: strip,
            type: "touch,pointer,wheel",
            dragMinimum: 4,
            onDrag: ({ deltaX }) => move(deltaX * 1.6),
            onWheel: ({ deltaX, deltaY, event }) => {
              if (Math.abs(deltaX) <= Math.abs(deltaY)) return;
              event.preventDefault();
              move(-deltaX);
            },
          })
        : undefined;
      if (!motionOn()) return ScrollTrigger.refresh();
      const time = open ? 0.95 : 0.75;
      wake(time + 1);
      Flip.from(state, { duration: time, ease: "expo.out", stagger: open ? 0.06 : 0.04, scale: true });
      gsap.fromTo(
        body,
        { height: from },
        {
          height: body.scrollHeight,
          duration: open ? 1.05 : 0.95,
          ease: open ? "power4.out" : "expo.out",
          clearProps: "height",
          overwrite: true,
        },
      );
      gsap.fromTo(
        extra,
        { opacity: open ? 0 : 1 },
        { opacity: open ? 1 : 0, duration: open ? 0.75 : 0.2, delay: open ? 0.2 : 0, clearProps: "opacity" },
      );
      scramble(word, { next: open ? "-" : "+", from: "noise" });
      clearTimeout(settle);
      settle = window.setTimeout(() => ScrollTrigger.refresh(), 1300);
    };
    const click = (event: MouseEvent) => {
      if ((event.target as Element).closest("a")) return;
      // The end of a drag is not a press.
      if (isOpen() && strip.contains(event.target as Node)) return;
      toggle(!isOpen());
    };
    const over = () => {
      if (!isOpen() && isWide()) scramble(word, { next: "View +" });
    };
    const out = () => {
      if (isWide()) scramble(word, { next: isOpen() ? "-" : "+", from: "noise" });
    };
    const key = (event: KeyboardEvent) => {
      if (!isOpen() || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? 420 : -420);
    };
    row.addEventListener("click", click);
    row.addEventListener("pointerenter", over);
    row.addEventListener("pointerleave", out);
    row.addEventListener("keydown", key);
    undo.push(() => {
      row.removeEventListener("click", click);
      row.removeEventListener("pointerenter", over);
      row.removeEventListener("pointerleave", out);
      row.removeEventListener("keydown", key);
      drag?.kill();
      row.removeAttribute("data-open");
      gsap.set([strip, body, ...items], { clearProps: "all" });
    });
  }
  // Below the width where rows open, none is open.
  const narrow = matchMedia("(max-width: 999.98px)");
  const shut = () => rows.forEach((row) => row.removeAttribute("data-open"));
  narrow.addEventListener("change", shut);

  // The way to all the work, at the foot of the window while the list is in it.
  const all = root.querySelector<HTMLElement>("[data-all-work]");
  if (all && motionOn()) {
    const live = gsap.matchMedia();
    live.add("(min-width: 1000px)", () => {
      const away = {
        opacity: 0,
        yPercent: 80,
        scale: 0.98,
        clipPath: "inset(0 0 80% 0)",
        visibility: "hidden",
      };
      const here = { opacity: 1, yPercent: 0, scale: 1, clipPath: "inset(0 0 0% 0)", visibility: "visible" };
      gsap.set(all, away);
      const go = (to: gsap.TweenVars) => () =>
        void gsap.to(all, { ...to, duration: 0.55, ease: "expo.out", overwrite: true });
      ScrollTrigger.create({
        trigger: list,
        start: "top 80%",
        end: "bottom 80%",
        onEnter: go(here),
        onEnterBack: go(here),
        onLeave: go(away),
        onLeaveBack: go(away),
      });
    });
    undo.push(() => live.revert());
  }

  // Which kind of work to show.
  const filters = root.querySelector<HTMLElement>("[data-filters]");
  if (filters) {
    const count = filters.querySelector<HTMLElement>("[data-count-shown]");
    const pick = (event: Event) => {
      const chosen = (event.target as Element).closest<HTMLElement>("[data-filter]");
      if (!chosen) return;
      for (const one of filters.querySelectorAll("[data-filter]"))
        one.setAttribute("aria-pressed", String(one === chosen));
      const kind = chosen.dataset.filter;
      let shown = 0;
      for (const row of rows) {
        row.hidden = Boolean(kind) && !row.dataset.kinds?.split("|").includes(kind!);
        if (!row.hidden) shown++;
      }
      if (count) scramble(count, { next: `[ ${String(shown).padStart(2, "0")} ]`, from: "noise" });
      ScrollTrigger.refresh();
      wake(0.5);
      if (motionOn())
        gsap.fromTo(
          rows.filter((row) => !row.hidden),
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.04,
            ease: "expo.out",
            clearProps: "opacity,transform",
            onUpdate: () => wake(),
          },
        );
    };
    filters.addEventListener("click", pick);
    undo.push(() => filters.removeEventListener("click", pick));
  }
  return () => {
    clearTimeout(settle);
    narrow.removeEventListener("change", shut);
    undo.forEach((off) => off());
  };
}
