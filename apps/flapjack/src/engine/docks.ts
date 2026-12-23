import { hasMouse, isWide, motionOn } from "@/lib/motion";
import { gsap } from "./gsap";

// The cards at the right edge. Each belongs to a section and rides up with it, until it reaches the
// stack under the "write to us" card and stays there. A docked card folds to its title once the
// reader has gone on by most of a window, or when they press its title.

const TOP = 70;
const GAP = 4;
const FOLD_AFTER = 800;

export function docks(root: HTMLElement) {
  const cards = [...root.querySelectorAll<HTMLElement>("[data-dock]")].map((el) => ({
    el,
    home: el.parentElement!,
    body: el.querySelector<HTMLElement>("[data-dock-body]")!,
    head: el.querySelector<HTMLElement>("[data-dock-toggle]")!,
    folded: false,
    asked: false,
    since: -1,
  }));
  if (!cards.length) return () => {};

  const fold = (card: (typeof cards)[number], folded: boolean) => {
    if (card.folded === folded) return;
    card.folded = folded;
    card.head.setAttribute("aria-expanded", String(!folded));
    card.el.toggleAttribute("data-folded-up", folded);
    card.body.inert = folded;
    gsap.to(card.body, { height: folded ? 0 : "auto", duration: motionOn() ? 0.35 : 0, ease: "expo.out" });
  };
  const place = () => {
    if (!isWide()) return;
    let y = TOP;
    for (const card of cards) {
      const natural = card.home.getBoundingClientRect().top + Number(card.el.dataset.dock || 0);
      const docked = natural <= y;
      if (docked && card.since < 0) card.since = scrollY;
      if (!docked) {
        card.since = -1;
        card.asked = false;
        fold(card, false);
      } else if (!card.asked && scrollY - card.since > FOLD_AFTER) fold(card, true);
      else if (!card.asked && scrollY - card.since < FOLD_AFTER / 2) fold(card, false);
      card.el.style.transform = `translate3d(0, ${Math.max(y, natural)}px, 0)`;
      y += card.el.offsetHeight + GAP;
    }
  };
  gsap.ticker.add(place);
  const undo = cards.map((card) => {
    const press = () => {
      card.asked = true;
      fold(card, !card.folded);
    };
    card.head.addEventListener("click", press);
    return () => card.head.removeEventListener("click", press);
  });
  return () => {
    gsap.ticker.remove(place);
    undo.forEach((off) => off());
  };
}

/** The small label that goes with the pointer over the list of work. */
export function cursor(root: HTMLElement) {
  const label = root.querySelector<HTMLElement>("[data-cursor]");
  const area = root.querySelector<HTMLElement>("[data-cases]");
  if (!label || !area || !hasMouse() || !motionOn()) return () => {};
  const x = gsap.quickTo(label, "x", { duration: 0.45, ease: "expo.out" });
  const y = gsap.quickTo(label, "y", { duration: 0.45, ease: "expo.out" });
  let shown = false;
  const show = (on: boolean) => {
    if (on === shown) return;
    shown = on;
    gsap.to(label, { opacity: on ? 1 : 0, duration: 0.25 });
  };
  const move = (event: PointerEvent) => {
    const target = event.target as Element;
    const row = target.closest?.("[data-case]");
    x(event.clientX + 14);
    y(event.clientY + 14);
    show(Boolean(row) && isWide() && !target.closest("a"));
    if (row)
      label.textContent = !row.hasAttribute("data-open")
        ? "Open"
        : target.closest("[data-strip]")
          ? "Drag"
          : "Close";
  };
  addEventListener("pointermove", move, { passive: true });
  return () => removeEventListener("pointermove", move);
}
