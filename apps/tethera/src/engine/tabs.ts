import { isWide, motionOn } from "@/lib/motion";
import { FAST, gsap, MID, ScrollTrigger, SLOW } from "./gsap";
import { hide, partsOf, show } from "./reveal";

/** Tabs. Where the panels are rooms, the old one swings off to one side and the new one in from the other;
    elsewhere the old parts leave and the new ones come. */
export function tabs(root: Element) {
  const undo = [...root.querySelectorAll<HTMLElement>("[data-tabs]")].map((box) => {
    const buttons = [...box.querySelectorAll<HTMLElement>("[role=tab]")];
    const panels = buttons.map((button) =>
      root.querySelector<HTMLElement>(`#${button.getAttribute("aria-controls")}`),
    ) as HTMLElement[];
    const mark = box.querySelector("[data-tab-mark]");
    let at = 0;
    let turn = 0;

    const point = (jump = false) =>
      mark &&
      gsap.to(mark, {
        x: buttons[at].offsetLeft,
        width: buttons[at].offsetWidth,
        duration: jump || !motionOn() ? 0 : MID,
        ease: "InOut",
      });
    const swing = (old: HTMLElement, next: HTMLElement, way: number) => {
      const story = gsap.timeline({ defaults: { duration: SLOW, ease: "InOut" } });
      for (const [i, name] of ["[data-room-info]", "[data-room-view]"].entries()) {
        const far = isWide() ? 125 : 110;
        story
          .fromTo(
            old.querySelector(name),
            { xPercent: 0, rotate: 0, opacity: 1 },
            { xPercent: -far * way, rotate: -15 * way, opacity: i ? 1 : 0 },
            0,
          )
          .fromTo(
            next.querySelector(name),
            { xPercent: far * way, rotate: 15 * way, opacity: i ? 1 : 0 },
            { xPercent: 0, rotate: 0, opacity: 1, clearProps: "transform,opacity" },
            0,
          );
      }
      return story;
    };
    const go = async (to: number) => {
      const [old, next] = [panels[at], panels[to]];
      if (to === at) return;
      const way = to > at ? 1 : -1;
      buttons.forEach((button, i) => {
        button.setAttribute("aria-selected", `${i === to}`);
        button.tabIndex = i === to ? 0 : -1;
      });
      at = to;
      point();
      const mine = ++turn;
      const end = () => {
        panels.forEach((panel, i) => {
          panel.hidden = i !== at;
          panel.inert = false;
          panel.removeAttribute("data-leaving");
        });
      };
      if (!motionOn()) return end();
      if (next.querySelector("[data-room-view]")) {
        // Both lie in the same cell of the grid while they pass each other.
        panels.forEach((panel) => (panel.hidden = panel !== old && panel !== next));
        old.inert = true;
        await swing(old, next, way);
      } else {
        hide(partsOf(old, "data-part"));
        await gsap.to({}, { duration: FAST });
        if (mine === turn) {
          end();
          show(partsOf(next, "data-part"));
        }
      }
      if (mine === turn) end();
    };
    const click = (event: Event) => {
      const i = buttons.indexOf((event.target as Element).closest("[role=tab]") as HTMLElement);
      if (i >= 0) void go(i);
    };
    const key = (event: KeyboardEvent) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step || !(event.target as Element).matches("[role=tab]")) return;
      event.preventDefault();
      const to = (at + step + buttons.length) % buttons.length;
      buttons[to].focus();
      void go(to);
    };
    const place = () => point(true);
    place();
    box.addEventListener("click", click);
    box.addEventListener("keydown", key);
    ScrollTrigger.addEventListener("refresh", place);
    // The notes are not `data-reveal` parts: they come in with whichever tab is on.
    if (motionOn())
      ScrollTrigger.create({
        trigger: panels[0],
        start: "top 90%",
        once: true,
        onEnter: () =>
          show(partsOf(panels[at], "data-part").filter(({ els }) => !els[0].closest("[data-slider]"))),
      });
    return () => {
      turn++;
      box.removeEventListener("click", click);
      box.removeEventListener("keydown", key);
      ScrollTrigger.removeEventListener("refresh", place);
    };
  });
  return () => undo.forEach((fn) => fn());
}

/** Questions: one answer open at a time. */
export function folds(root: Element) {
  const items = [...root.querySelectorAll<HTMLElement>("[data-fold]")];
  const set = (item: HTMLElement, open: boolean) => {
    if (item.hasAttribute("data-open") === open) return;
    const body = item.querySelector<HTMLElement>(".asked__answer");
    item.querySelector("button")?.setAttribute("aria-expanded", `${open}`);
    item.toggleAttribute("data-open", open);
    if (!body || !motionOn()) return;
    const settle = () => ScrollTrigger.refresh(true);
    if (open) show(partsOf(body, "data-part"), 0.25);
    gsap.fromTo(
      body,
      { height: open ? 0 : body.offsetHeight },
      { height: open ? "auto" : 0, duration: MID, ease: "InOut", overwrite: true, onComplete: settle },
    );
  };
  const click = (event: Event) => {
    const item = (event.target as Element).closest("button")?.closest<HTMLElement>("[data-fold]");
    if (!item) return;
    const open = !item.hasAttribute("data-open");
    for (const other of items) set(other, other === item && open);
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}

/** The reasons to stay turn over to their text; on a phone the last of them wait behind a button. */
export function reasons(root: Element) {
  const cards = [...root.querySelectorAll<HTMLElement>("[data-reason]")];
  const click = (event: Event) => {
    const target = event.target as Element;
    const card = target.closest<HTMLElement>("[data-reason]");
    if (card)
      for (const other of cards)
        other.setAttribute(
          "aria-expanded",
          `${other === card && other.getAttribute("aria-expanded") !== "true"}`,
        );
    const more = target.closest<HTMLElement>("[data-more]");
    if (!more) return;
    more.closest("[data-stay]")?.setAttribute("data-all", "");
    cards[3]?.focus({ preventScroll: true });
    ScrollTrigger.refresh();
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}
