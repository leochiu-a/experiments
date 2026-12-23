import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { isWide, motionOn, WIDE } from "@/lib/motion";
import { belt, headroom, magnets, map, tones } from "./chrome";
import { dialogs } from "./dialogs";
import { loadFilm } from "./film";
import { gsap, ScrollTrigger } from "./gsap";
import { keyboard } from "./keyboard";
import { openSheet } from "./overture";
import { partsOf, readOut, revealOnScroll, show, unsplitAll } from "./reveal";
import { scenes } from "./scenes";
import { scroller, scrollTo } from "./scroll";
import { seasons } from "./seasons";
import { sliders } from "./slider";
import { folds, reasons, tabs } from "./tabs";
import { arrived, travel } from "./travel";
import { weave } from "./weave";
import { wind } from "./wind";

/** Brings a page to life. React has rendered it whole and does not draw it again; everything here is
    attached to its data attributes and taken off when the page goes. */
export function usePage(name: string) {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const page = root.current;
    if (!page) return;
    let gone = false;
    const undo: (() => void)[] = [];
    const context = gsap.context(() => {}, page);
    const make = (build: () => (() => void) | void) => {
      const off = context.add(build) as unknown;
      if (typeof off === "function") undo.push(off as () => void);
    };

    scroller()?.resize();
    if (motionOn()) scrollTo(0, true);
    undo.push(travel(page, router), dialogs(page), folds(page), reasons(page), wind(page), headroom(page));
    make(() => magnets(page));
    make(() => map(page));
    make(() => belt(page));

    const hero = page.querySelector("[data-hero]");
    // Outside any context: the sheet belongs to the visit, not to the page it opens on.
    const open = openSheet(page, arrived, (tell) =>
      Promise.all([hero && isWide() ? loadFilm(tell) : tell(1), document.fonts.ready]),
    );
    if (hero && motionOn() && isWide()) void loadFilm(() => {});

    // The layout differs by width, so crossing it builds everything that measures again.
    const live = gsap.matchMedia();
    const build = (wide: boolean) => (scope: gsap.Context) => {
      const offs = [weave(page, wide), sliders(page), tabs(page), seasons(page)];
      if (motionOn()) {
        offs.push(scenes(page, wide), keyboard(page));
        void document.fonts.ready.then(() => !gone && scope.add(() => readOut(page)));
        void open.then(() => {
          if (gone) return;
          scope.add(() => {
            if (hero) show(partsOf(hero, "data-hero-part"), 0.1);
            revealOnScroll(page);
          });
          if (location.hash) scroller()?.scrollTo(location.hash, { immediate: true, force: true });
        });
      }
      return () => {
        offs.forEach((off) => off());
        unsplitAll();
      };
    };
    live.add(`(min-width: ${WIDE}px)`, build(true));
    live.add(`(max-width: ${WIDE - 0.02}px)`, build(false));
    undo.push(tones(page));
    void document.fonts.ready.then(() => !gone && ScrollTrigger.refresh());

    return () => {
      gone = true;
      live.revert();
      undo.reverse().forEach((off) => off());
      context.revert();
      unsplitAll();
    };
  }, [name, router]);
  return root;
}
