import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";
import { gsap, ScrollTrigger } from "./gsap";
import { keyboard } from "./keyboard";
import { letters, lit, rise } from "./lit";
import { lift, progress } from "./loader";

/** Brings a page to life. React has rendered it whole and in its still state; what moves is attached to data
    attributes here and taken off when the page goes. */
export function usePage() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    // The engines never run on the server; this line keeps them out of its bundle.
    if (import.meta.env.SSR) return;
    const page = root.current;
    if (!page || !motionOn()) return;

    const lenis = new Lenis({
      lerp: 0.13,
      prevent: (node) => node.closest("[data-menu]") !== null,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const gone = new AbortController();
    const stops = [keyboard(page, lenis), rise(page), notches(page)];

    const fonts = Promise.all(
      ['400 70px "Host Grotesk Variable"', '500 13px "Martian Mono Variable"'].map((face) =>
        document.fonts.load(face),
      ),
    );
    const hero = page.querySelector<HTMLElement>("[data-opening]");
    const scene = hero ? start(hero, gone.signal, stops) : Promise.resolve();
    void fonts.then(() => {
      if (gone.signal.aborted) return;
      stops.push(lit(page), yard(page, gone.signal));
      ScrollTrigger.refresh();
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) lenis.scrollTo(target, { immediate: true, force: true });
    });
    void lift(Promise.all([fonts, scene]));

    return () => {
      gone.abort();
      for (const stop of stops) stop();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return root;
}

/** The three sentences over the film, each with the share of the scroll in which it comes and goes. */
const SAID = [
  [0.02, 0.17, 0.24, 0.32],
  [0.37, 0.53, 0.58, 0.65],
  [0.7, 0.82, 0.93, 0.99],
];

async function start(hero: HTMLElement, signal: AbortSignal, stops: (() => void)[]) {
  const host = hero.querySelector<HTMLElement>("[data-film]")!;
  let seek: (p: number) => void = () => {};
  let at = 0;
  const lines = [...hero.querySelectorAll<HTMLElement>("[data-said]")];
  void document.fonts.ready.then(() => {
    if (signal.aborted) return;
    const said = lines.map((el) => letters(el));
    const tell = (p: number) => {
      at = p;
      seek(p);
      hero.toggleAttribute("data-moved", p > 0.012);
      said.forEach(({ show }, i) => {
        const [a, b, c, d] = SAID[i];
        show(Math.min(1, Math.max(0, (p - a) / (b - a))), Math.min(1, Math.max(0, (p - c) / (d - c))));
      });
    };
    const trigger = ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom bottom",
      onUpdate: ({ progress: p }) => tell(p),
      onRefresh: ({ progress: p }) => tell(p),
    });
    tell(trigger.progress);
    stops.push(() => {
      trigger.kill();
      for (const { stop } of said) stop();
    });
  });
  const { opening } = await import("./opening");
  const made = await opening(host, progress, signal).catch(() => null);
  if (!made) {
    // Without WebGL the first picture stays, and gets dark enough at the end for the words.
    if (!signal.aborted) hero.dataset.film = "none";
    return;
  }
  if (signal.aborted) return made.stop();
  hero.dataset.film = "on";
  stops.push(made.stop);
  seek = made.seek;
  seek(at);
}

/** The four steps and the board beside them. */
function yard(page: HTMLElement, signal: AbortSignal) {
  const steps = page.querySelector<HTMLElement>("[data-steps]");
  const canvas = page.querySelector<HTMLCanvasElement>("[data-board]");
  if (!steps || !canvas) return () => {};
  const list = [...steps.querySelectorAll<HTMLElement>("[data-step]")];
  let stop = () => {};
  let now = 0;
  let show: (step: number) => void = () => {};
  const look = () => {
    // Side by side the page scrolls past them; on a narrow window the row itself is swiped.
    const across = steps.scrollWidth > steps.clientWidth + 4;
    let next = 0;
    list.forEach((el, i) => {
      const box = el.getBoundingClientRect();
      if (across ? box.left < innerWidth * 0.4 : box.top < innerHeight * 0.62) next = i;
    });
    if (next !== now) show((now = next));
  };
  addEventListener("scroll", look, { passive: true });
  steps.addEventListener("scroll", look, { passive: true });
  // Loaded only when the reader comes near it.
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      void import("./board")
        .then(({ board }) => board(canvas, signal))
        .then((made) => {
          if (!made) return;
          if (signal.aborted) return made.stop();
          canvas.dataset.live = "";
          stop = made.stop;
          show = made.show;
          show(now);
        })
        .catch(() => {});
    },
    { rootMargin: "120% 0px" },
  );
  near.observe(canvas);
  return () => {
    near.disconnect();
    removeEventListener("scroll", look);
    steps.removeEventListener("scroll", look);
    delete canvas.dataset.live;
    stop();
  };
}

/** The tabs between dark and light sections flatten as they leave through the top. */
function notches(page: HTMLElement) {
  const tweens = [...page.querySelectorAll<HTMLElement>("[data-notch]")].map((el) =>
    gsap.fromTo(
      el,
      { scaleY: 1 },
      {
        scaleY: 0.25,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 55%", end: "top top", scrub: true },
      },
    ),
  );
  return () => {
    for (const tween of tweens) {
      tween.scrollTrigger?.kill();
      tween.revert();
    }
  };
}
