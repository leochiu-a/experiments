import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";

// The tour lives in the root, the pages come and go. Each page says so itself once it is in the document: the
// address changes earlier than that.
let tour: { arrive: (index: number) => void; stop: () => void } | null = null;
let here = 0;

/** Called by every page: 0 for the home page, 1 to 3 for the other mountains. */
export function useArrival(index: number) {
  useEffect(() => {
    here = index;
    tour?.arrive(index);
  }, [index]);
}

/** Mounted once, in the root: the canvas, smooth scrolling and the journeys between pages. */
export function useTour() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The engine never runs on the server; this line keeps it out of its bundle.
    if (import.meta.env.SSR) return;
    if (!host.current || !motionOn()) return;
    const box = host.current;
    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    let gone = false;
    void import("./tour").then((engine) => {
      if (gone) return;
      tour = engine.tour(box, lenis, here);
      tour.arrive(here);
    });
    return () => {
      gone = true;
      tour?.stop();
      tour = null;
      lenis.destroy();
    };
  }, []);
  return host;
}
