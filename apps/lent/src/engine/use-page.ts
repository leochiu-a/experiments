import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef } from "react";
import { href } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";

/** Brings the page to life. React has rendered it whole and still; engine/story.ts moves what carries data attributes. */
export function usePage(pick: (index: number | null) => void) {
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    // The engine never runs on the server; this line keeps it out of its bundle.
    if (import.meta.env.SSR) return;
    if (!page.current || !motionOn()) return;
    const main = page.current;
    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    let stop = () => {};
    let gone = false;
    // Phones get all sixty-four things on one smaller sheet, the one the record card uses.
    const sheets = innerWidth < 1000 ? ["things"] : ["things-0", "things-1", "things-2", "things-3"];
    void import("./story").then(({ story }) => {
      if (!gone)
        stop = story(
          main,
          lenis,
          pick,
          sheets.map((name) => href(`/img/${name}.webp`)),
        );
    });
    return () => {
      gone = true;
      stop();
      lenis.destroy();
    };
  }, [pick]);
  return page;
}
