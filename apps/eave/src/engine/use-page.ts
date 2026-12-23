import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { motionOn, WIDE } from "@/lib/motion";
import { depth, magnets, ring, tones } from "./chrome";
import { raiseCurtain } from "./curtain";
import { dialogs } from "./dialogs";
import { FAST, gsap, ScrollTrigger } from "./gsap";
import { keyboard } from "./keyboard";
import { pins } from "./pins";
import { revealOnScroll, unsplitAll } from "./reveal";
import { fit, scenes } from "./scenes";
import { scroller, scrollTo, settle } from "./scroll";
import { sliders } from "./slider";
import { sway } from "./sway";
import { daylight, folds, tabs } from "./tabs";
import { arrived, travel } from "./travel";
import { viewer } from "./viewer";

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
    if (motionOn()) {
      if (arrived) gsap.fromTo(page, { opacity: 0 }, { opacity: 1, duration: FAST, clearProps: "opacity" });
      else scrollTo(0, true);
    }
    undo.push(
      travel(page, router),
      fit(page),
      daylight(page),
      dialogs(page),
      viewer(page),
      folds(page),
      depth(page),
    );
    make(() => sliders(page));
    make(() => tabs(page));
    make(() => pins(page));
    make(() => magnets(page));

    // The scenes differ by width, so crossing it builds them again.
    const live = gsap.matchMedia();
    if (motionOn()) {
      undo.push(ring(page), settle(page), sway(page));
      // Outside any context: the curtain belongs to the visit, not to the page it opens on.
      const risen = raiseCurtain(page.querySelector("[data-hero-zoom]"));
      const build = (wide: boolean) => (scope: gsap.Context) => {
        const sideways = scenes(page, wide);
        void risen.then(() => {
          if (gone) return;
          scope.add(() => revealOnScroll(page, sideways));
          scope.add(() => keyboard(page, sideways));
        });
      };
      live.add(`(min-width: ${WIDE}px)`, build(true));
      live.add(`(max-width: ${WIDE - 0.02}px)`, build(false));
    }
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
