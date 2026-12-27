import { FIGURES, type FigureName } from "@/figures/index.ts";
import type { Shape } from "@/figures/kit.ts";
import { gsap } from "./gsap";

// Every figure on the page plays from here, on one clock, and only while it is in the window.

/** Writes what changed between two poses of the same drawing. Both have the same shapes in the same order. */
export function patch(nodes: HTMLCollection, from: Shape[], to: Shape[]) {
  for (let i = 0; i < to.length; i++) {
    const { attrs, kids } = to[i];
    const before = from[i];
    for (const name in attrs)
      if (attrs[name] !== before.attrs[name]) nodes[i].setAttribute(name, String(attrs[name]));
    if (kids && before.kids) patch(nodes[i].children, before.kids, kids);
  }
}

export function players(page: Element) {
  type Player = { el: SVGElement; name: FigureName; pose: Shape[]; time: number };
  const seen = new Set<Player>();
  const all = new Map<Element, Player>();
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const player = all.get(target);
      if (player) seen[isIntersecting ? "add" : "delete"](player);
    }
  });
  for (const el of page.querySelectorAll<SVGElement>("[data-figure]")) {
    const name = el.dataset.figure as FigureName;
    all.set(el, { el, name, pose: FIGURES[name].draw(0), time: 0 });
    watch.observe(el);
  }
  const tick = (_: number, delta: number) => {
    for (const player of seen) {
      player.time += Math.min(delta, 100) / 1000;
      const pose = FIGURES[player.name].draw(player.time);
      patch(player.el.children, player.pose, pose);
      player.pose = pose;
    }
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    watch.disconnect();
    for (const { el, name, pose } of all.values()) patch(el.children, pose, FIGURES[name].draw(0));
  };
}
