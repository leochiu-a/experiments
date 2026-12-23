import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";
import { goo } from "./goo";
import { gsap, ScrollTrigger } from "./gsap";
import { collections, opening, overview, sheet } from "./home";
import { keyboard } from "./keyboard";
import { revealOnScroll, unsplitAll } from "./reveal";
import { scroller } from "./scroll";
import { progress, toHash } from "./travel";

/** Brings a page to life. React has rendered it whole; what moves is attached to its data attributes here
    and taken off when the page goes. Components with a state of their own (the catalogue, a piece) keep
    their parts out of it. */
export function usePage(name: string) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = root.current;
    if (!page) return;
    let gone = false;
    const undo: (() => void)[] = [];
    const late = (off: () => void) => (gone ? off() : undo.push(off));
    const context = gsap.context(() => {}, page);
    scroller()?.resize();

    for (const row of page.querySelectorAll<HTMLElement>("[data-goo]")) undo.push(goo(row));
    undo.push(overview(page));
    if (motionOn()) undo.push(keyboard(page));

    // three.js is large, and only these need it.
    const flight = page.querySelector<HTMLElement>("[data-tunnel]");
    if (flight) void import("./tunnel").then(({ tunnel }) => tunnel(flight).then(late));
    const shades = [...page.querySelectorAll<HTMLElement>("[data-leaves]")];
    if (shades.length)
      void import("./leaves").then(({ leaves }) => shades.forEach((el) => !gone && late(leaves(el))));

    const html = document.documentElement;
    const start = () => {
      if (gone) return;
      if (motionOn())
        context.add(() => {
          opening(page);
          undo.push(collections(page) ?? (() => {}));
          sheet(page);
          revealOnScroll(page);
        });
      ScrollTrigger.refresh();
      if (location.hash) toHash(location.hash, true);
      delete html.dataset.loading;
    };
    const fonts = document.fonts.ready;
    if ("loading" in html.dataset) void progress(fonts);
    void fonts.then(start);

    return () => {
      gone = true;
      undo.reverse().forEach((off) => off());
      unsplitAll();
      context.revert();
    };
  }, [name]);
  return root;
}
