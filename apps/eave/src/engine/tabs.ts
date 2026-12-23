import { motionOn } from "@/lib/motion";
import { FAST, gsap, MID, ScrollTrigger, SLOW } from "./gsap";
import { conceal, hide, partsOf, show } from "./reveal";

/** Tabs with a marker that slides to the one that is on. */
export function tabs(root: Element) {
  const undo = [...root.querySelectorAll<HTMLElement>("[data-tabs]")].map((box) => {
    const buttons = [...box.querySelectorAll<HTMLElement>("[role=tab]")];
    const panels = buttons.map((button) =>
      root.querySelector<HTMLElement>(`#${button.getAttribute("aria-controls")}`),
    );
    const mark = box.querySelector("[data-tab-mark]");
    let at = 0;
    let turn = 0;

    const point = (jump = false) => {
      const on = buttons[at];
      const upright = box.querySelector("[aria-orientation=vertical]");
      gsap.to(mark, {
        ...(upright
          ? { y: on.offsetTop, height: on.offsetHeight }
          : { x: on.offsetLeft, width: on.offsetWidth }),
        duration: jump || !motionOn() ? 0 : MID,
        ease: "InOut",
      });
    };
    const go = async (to: number) => {
      const [old, next] = [panels[at], panels[to]];
      if (to === at || !old || !next) return;
      buttons.forEach((button, i) => {
        button.setAttribute("aria-selected", `${i === to}`);
        button.tabIndex = i === to ? 0 : -1;
      });
      at = to;
      point();
      const mine = ++turn;
      if (!motionOn()) {
        old.hidden = true;
        next.hidden = false;
        return;
      }
      const parts = partsOf(next, "data-part");
      const cover = parts.filter(({ kind }) => kind === "slide");
      if (cover.length) {
        // Pictures lie on one another: the old one stays under the new one while that is wiped in.
        panels.forEach((panel) => {
          if (panel !== old && panel !== next && panel) panel.hidden = true;
        });
        next.hidden = false;
        next.style.zIndex = "1";
        old.style.zIndex = "0";
        conceal(parts);
        hide(partsOf(old, "data-part"));
        show(cover);
        await gsap.to({}, { duration: MID });
      } else {
        hide(partsOf(old, "data-part"));
        await gsap.to({}, { duration: FAST });
      }
      if (mine !== turn) return;
      if (!cover.length) old.hidden = true;
      next.hidden = false;
      show(parts.filter(({ kind }) => kind !== "slide"));
      if (!cover.length) return;
      await gsap.to({}, { duration: SLOW - MID });
      if (mine === turn) old.hidden = true;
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
    if (motionOn() && panels[0])
      ScrollTrigger.create({
        trigger: box,
        start: "top bottom",
        once: true,
        onEnter: () => panels[at] && show(partsOf(panels[at] as HTMLElement, "data-part")),
      });
    return () => {
      box.removeEventListener("click", click);
      box.removeEventListener("keydown", key);
      ScrollTrigger.removeEventListener("refresh", place);
    };
  });
  return () => undo.forEach((fn) => fn());
}

/** The small print: one answer open at a time. */
export function folds(root: Element) {
  const items = [...root.querySelectorAll<HTMLElement>("[data-fold]")];
  const set = (item: HTMLElement, open: boolean) => {
    if (item.hasAttribute("data-open") === open) return;
    const body = item.querySelector<HTMLElement>(".fact__body");
    if (!body) return;
    item.querySelector("button")?.setAttribute("aria-expanded", `${open}`);
    const parts = partsOf(body, "data-part");
    if (!motionOn()) {
      item.toggleAttribute("data-open", open);
      return;
    }
    const settle = () => ScrollTrigger.refresh(true);
    if (open) {
      item.setAttribute("data-open", "");
      gsap.fromTo(
        body,
        { height: 0 },
        { height: "auto", duration: MID, ease: "InOut", overwrite: true, onComplete: settle },
      );
      show(parts, 0.3);
    } else {
      hide(parts);
      gsap.to(body, {
        height: 0,
        duration: MID,
        ease: "InOut",
        overwrite: true,
        onComplete: () => {
          item.removeAttribute("data-open");
          settle();
        },
      });
    }
  };
  const click = (event: Event) => {
    const item = (event.target as Element).closest("button")?.closest<HTMLElement>("[data-fold]");
    if (!item) return;
    const open = item.querySelector("button")?.getAttribute("aria-expanded") !== "true";
    for (const other of items) set(other, other === item && open);
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}

/** Day and night of the first picture. */
export function daylight(root: Element) {
  const stage = root.querySelector<HTMLElement>("[data-hero]");
  const buttons = [...root.querySelectorAll<HTMLElement>("[data-time]")];
  const click = (event: Event) => {
    const time = (event.target as Element).closest<HTMLElement>("[data-time]")?.dataset.time;
    if (!stage || !time) return;
    stage.dataset.hero = time;
    for (const button of buttons) button.setAttribute("aria-pressed", `${button.dataset.time === time}`);
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}
