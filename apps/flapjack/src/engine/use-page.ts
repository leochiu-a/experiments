import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";
import { cases } from "./cases";
import { dialogs } from "./dialogs";
import { cursor, docks } from "./docks";
import { backstage } from "./gl/backstage";
import { gsap, ScrollTrigger } from "./gsap";
import { type Header, header } from "./header";
import { endless, marquee } from "./marquee";
import { dropSplits, revealAll, reveals, rollovers } from "./reveal";
import { scroller, scrollTo } from "./scroll";
import { travel } from "./travel";
import { clear, open } from "./wipe";

let bar: Header | undefined;
let visited = false;

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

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
    // Outside any page's context: the bar, the sheet and the canvas belong to the visit.
    bar ??= header(document.querySelector<HTMLElement>("[data-header]")!);
    const stage = backstage()?.watch(page);
    const wake = stage?.wake ?? (() => {});
    if (stage) undo.push(stage.stop);

    scroller()?.resize();
    if (motionOn()) scrollTo(0, true);
    // Links live in the bar and in the page alike.
    undo.push(travel(document.body, router), rollovers(document.body), dialogs(document.body), time(page));
    context.add(() => {
      undo.push(cases(page, wake), docks(page), cursor(page), marquee(page), endless(page, wake));
    });

    const begin = () => {
      if (gone) return;
      context.add(() => {
        reveals(page, stage?.reveal);
        const hero = page.querySelector("[data-backdrop][data-hero]");
        const now = stage?.values(hero);
        if (now) {
          gsap.fromTo(now, { zoom: 2 }, { zoom: 1, duration: 3.15, ease: "power4.out", onUpdate: wake });
          gsap.fromTo(
            now,
            { full: 0 },
            { full: 1, duration: 1.95, delay: 0.6, ease: "power3.in", onUpdate: wake },
          );
        }
        undo.push(bar!.follow(page));
      });
      page.setAttribute("data-begun", "");
    };
    if (!visited) {
      visited = true;
      const loaded =
        document.readyState === "complete"
          ? wait(0)
          : new Promise((resolve) => addEventListener("load", resolve, { once: true }));
      void open([wait(350), document.fonts.ready, loaded, wait(1100)], begin);
    } else {
      begin();
      clear();
    }
    const tab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      removeEventListener("keydown", tab);
      revealAll(page);
    };
    addEventListener("keydown", tab);
    void document.fonts.ready.then(() => !gone && ScrollTrigger.refresh());

    return () => {
      gone = true;
      removeEventListener("keydown", tab);
      undo.reverse().forEach((off) => off());
      dropSplits();
      context.revert();
    };
  }, [name, router]);
  return root;
}

/** The clocks in the bars at the foot of a page. */
function time(page: HTMLElement) {
  const faces = [...page.querySelectorAll<HTMLElement>("[data-clock]")];
  if (!faces.length) return () => {};
  const tick = () => {
    const now = new Date();
    const text = [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map((n) => String(n).padStart(2, "0"))
      .join(" : ");
    for (const face of faces) face.textContent = text;
  };
  tick();
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}
