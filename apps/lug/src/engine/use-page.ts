import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";
import { lift } from "./cover";
import { gsap, ScrollTrigger } from "./gsap";
import { players } from "./players";
import { rails } from "./rails";
import { road } from "./road";

/** Brings a page to life. React has rendered it whole and in its still state; what moves is attached to data
    attributes here and taken off when the page goes. With motion off nothing is attached. */
export function usePage() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const page = root.current;
    if (!page || !motionOn()) return;
    const lenis = new Lenis({
      lerp: 0.14,
      anchors: true,
      prevent: (node) => node.closest("dialog") !== null,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const media = gsap.matchMedia(page);
    // The road and the cards lie differently on either side of this width (styles/home.css).
    media.add({ wide: "(min-width: 1000px)", narrow: "(max-width: 999.98px)" }, () => {
      const stage = page.querySelector<HTMLElement>("[data-stage]");
      if (stage) road(stage);
      scenes(page);
    });
    const stops = [players(page), arrivals(page), rails(page, () => lenis.velocity)];
    // The layout is measured again once the fonts have set the lines.
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
    void lift();

    return () => {
      for (const stop of stops) stop();
      media.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return root;
}

/** Figures and things jump up, and cards rise, the first time they are reached. */
function arrivals(page: HTMLElement) {
  const come = {
    pop: { from: { scale: 0.75, y: 90, opacity: 0 }, ease: "elastic.out(1, 0.45)", duration: 1.5 },
    rise: { from: { y: 70 }, ease: "back.out(1.6)", duration: 1.1 },
  };
  const watch = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        watch.unobserve(target);
        const { ease, duration } = "pop" in (target as HTMLElement).dataset ? come.pop : come.rise;
        gsap.to(target, { scale: 1, y: 0, duration, ease, clearProps: "transform" });
        gsap.to(target, { opacity: 1, duration: 0.15 });
      }
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  const parts = [...page.querySelectorAll<HTMLElement>("[data-pop], [data-rise]")];
  for (const el of parts) {
    gsap.set(el, "pop" in el.dataset ? come.pop.from : come.rise.from);
    watch.observe(el);
  }
  return () => {
    watch.disconnect();
    gsap.killTweensOf(parts);
    gsap.set(parts, { clearProps: "all" });
  };
}

function scenes(page: HTMLElement) {
  // The first screen sinks back while the sheet comes up over it.
  const hero = page.querySelector("[data-hero]");
  const title = page.querySelector("[data-hero-title]");
  if (hero && title) {
    const over = {
      trigger: page.querySelector("[data-sheet]"),
      start: "top bottom",
      end: "top top",
      scrub: true,
    };
    gsap.to(title, { scale: 0.86, yPercent: 10, ease: "none", scrollTrigger: over });
    gsap.to(hero, { "--dim": 0.32, ease: "none", scrollTrigger: over });
  }
  // Things on the way drift a little against the page.
  for (const el of page.querySelectorAll<HTMLElement>("[data-drift]"))
    gsap.fromTo(
      el,
      { yPercent: 60 * Number(el.dataset.drift), rotation: -14 * Number(el.dataset.drift) },
      {
        yPercent: -60 * Number(el.dataset.drift),
        rotation: 14 * Number(el.dataset.drift),
        ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  // Cards come in crooked and are put down straight.
  page.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el, i) =>
    gsap.fromTo(
      el,
      { rotation: i % 2 ? 7 : -7 },
      {
        rotation: 0,
        ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "top 35%", scrub: true },
      },
    ),
  );
}
