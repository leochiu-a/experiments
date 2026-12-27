import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";
import { lift } from "./cover";
import { dress } from "./dress";
import { gsap, ScrollTrigger } from "./gsap";
import { keyboard } from "./keyboard";
import { rails } from "./rails";
import { scenes } from "./scenes";
import { turn } from "./turn";
import { words } from "./words";

/** Brings a page to life. React has rendered it whole and in its still state; what moves is attached to data
    attributes here and taken off when the page goes. With motion off only the ground's colour follows the page. */
export function usePage() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const unground = ground(page);
    if (!motionOn()) return unground;

    const lenis = new Lenis({
      lerp: 0.13,
      anchors: true,
      prevent: (node) => node.closest("dialog") !== null,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const gone = new AbortController();
    const media = gsap.matchMedia(page);
    const stops = [unground, rails(page, () => lenis.velocity), keyboard(page, lenis)];
    for (const canvas of page.querySelectorAll<HTMLCanvasElement>("[data-turn]")) stops.push(turn(canvas));
    const card = page.querySelector<HTMLElement>("[data-ghost]");
    const dressed = card ? dress(card, gone.signal) : Promise.resolve();
    // Without the canvas the still pictures stay; that is no error.
    dressed.catch(() => {});

    const fonts = Promise.all(
      ['700 40px "Archivo Variable"', '400 40px "Elsie"'].map((face) => document.fonts.load(face)),
    );
    // Lines can only be split once the fonts have set them.
    void fonts.then(() => {
      if (gone.signal.aborted) return;
      media.add({ wide: "(min-width: 1000px)", narrow: "(max-width: 999.98px)" }, ({ conditions }) => {
        words(page, scenes(page, conditions!.wide));
        ScrollTrigger.refresh();
      });
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) lenis.scrollTo(target, { immediate: true, force: true });
    });
    void lift([
      fonts,
      dressed,
      ...[...page.querySelectorAll<HTMLImageElement>("[data-first]")].map((img) => img.decode()),
    ]);

    return () => {
      gone.abort();
      for (const stop of stops) stop();
      media.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return root;
}

/** The ground is one colour for the whole window and changes when a section with another one reaches the middle. */
function ground(page: HTMLElement) {
  const parts = [page, ...page.querySelectorAll<HTMLElement>("[data-ground]")].filter(
    (part) => part.dataset.ground,
  );
  const look = () => {
    let now = parts[0];
    for (const part of parts) if (part.getBoundingClientRect().top < innerHeight * 0.55) now = part;
    if (now) document.documentElement.dataset.ground = now.dataset.ground;
  };
  look();
  addEventListener("scroll", look, { passive: true });
  addEventListener("resize", look);
  return () => {
    removeEventListener("scroll", look);
    removeEventListener("resize", look);
  };
}
