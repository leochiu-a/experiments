import { WIDE } from "@/lib/motion";
import { gsap, MID, ScrollTrigger, SLOW } from "./gsap";
import { hide, partsOf, show } from "./reveal";

// What the scroll drives. Each scene is a section that is taller than what it shows: the stage in it
// is sticky, and the extra height is the length of its timeline.

const one = (root: Element, selector: string) => root.querySelector<HTMLElement>(selector);

/** Parts that come while their section is past a line and go again when the reader scrolls back. */
const withParts = (section: Element) => {
  const parts = partsOf(section, "data-part");
  return { onEnter: () => show(parts, 0.1), onLeaveBack: () => hide(parts) };
};

/** Builds the scenes of a page; returns the tween that pulls each sideways track, for the reveals. */
export function scenes(root: Element, wide: boolean) {
  const sideways = new Map<Element, gsap.core.Tween>();
  const scene = (name: string, build: (section: HTMLElement) => void) => {
    const section = one(root, `[data-scene="${name}"]`);
    if (section) build(section);
  };

  scene("hero", (section) => {
    const text = one(section, "[data-hero-text]");
    const view = one(section, "[data-hero-view]");
    if (!text || !view) return;
    const play = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    if (wide)
      play
        .fromTo(
          text,
          { y: 0 },
          { y: () => innerHeight - 1.25 * view.offsetHeight, ease: "Ease", duration: 0.6 },
        )
        .fromTo(
          view,
          { y: 0 },
          { y: () => innerHeight - view.offsetHeight, ease: "Ease", duration: 0.6 },
          "<",
        );
    play.fromTo(
      view,
      { scale: 1, transformOrigin: "50% 75%" },
      { scale: 2, ease: "In", duration: 0.6 },
      wide ? "-=0.2" : 0,
    );
  });

  scene("reasons", (section) => {
    gsap.fromTo(
      section.querySelectorAll("[data-arc-text]"),
      { wordSpacing: "0em" },
      {
        wordSpacing: "0.9em",
        ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });

  scene("track", (section) => {
    const row = one(section, "[data-track]");
    const idea = one(section, "[data-idea]");
    const body = one(section, "[data-idea-body]");
    if (!row || !idea || !body) return;
    // The first screen grows out of the page while the track comes up to its place.
    gsap.fromTo(
      body,
      { opacity: 0, scale: 0.75 },
      {
        opacity: 1,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: wide ? "top 40%" : "top 60%",
          end: wide ? "top top" : "top 10%",
          scrub: 0.5,
          ...withParts(idea),
        },
      },
    );
    const route = one(section, "[data-route]");
    const stops = section.querySelectorAll("[data-stop]");
    const draw = () => {
      gsap.fromTo(
        route,
        { clipPath: "inset(-10% 100% -10% 0%)" },
        { clipPath: "inset(-10% 0% -10% 0%)", duration: 2 * SLOW, ease: "Out", delay: MID },
      );
      gsap.to(stops, { opacity: 1, duration: MID, delay: MID, stagger: 0.12 });
    };
    gsap.set(route, { clipPath: "inset(-10% 100% -10% 0%)" });
    gsap.set(stops, { opacity: 0 });
    if (!wide) {
      ScrollTrigger.create({ trigger: route, start: "top bottom", once: true, onEnter: draw });
      return;
    }

    const far = () => row.scrollWidth - innerWidth;
    section.style.height = `${row.scrollWidth}px`;
    const pull = gsap.to(row, {
      x: () => -far(),
      ease: "Side",
      scrollTrigger: {
        trigger: section,
        start: "2.5% top",
        end: "97.5% bottom",
        scrub: 0.25,
        invalidateOnRefresh: true,
        onRefreshInit: () => {
          section.style.height = `${row.scrollWidth}px`;
        },
      },
    });
    sideways.set(section, pull);
    ScrollTrigger.create({
      trigger: route,
      containerAnimation: pull,
      start: "left bottom",
      once: true,
      onEnter: draw,
    });
    const along = { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.25 };
    gsap.fromTo(
      section.querySelectorAll("[data-shift]"),
      { xPercent: gsap.utils.wrap([-5, 25, -15]) },
      { xPercent: gsap.utils.wrap([5, -25, 25]), ease: "none", scrollTrigger: along },
    );
    gsap.fromTo(".spray--shore", { xPercent: 0 }, { xPercent: -25, ease: "none", scrollTrigger: along });
    gsap.fromTo(
      ".spray--way",
      { yPercent: 0 },
      {
        yPercent: 25,
        ease: "none",
        scrollTrigger: { trigger: section, start: "bottom bottom", end: "bottom top", scrub: 0.25 },
      },
    );
  });

  scene("aerial", (section) => {
    gsap.from(one(section, "[data-aerial]"), {
      scale: 1.15,
      ease: "Ease",
      scrollTrigger: { trigger: section, start: "top bottom", end: "bottom bottom", scrub: 0.25 },
    });
  });

  scene("amenities", (section) => {
    gsap
      .timeline({ scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true } })
      .fromTo(one(section, "[data-amen-view]"), { scale: 1 }, { scale: 2, ease: "In" })
      .fromTo(one(section, "[data-tabs]"), { opacity: 1 }, { opacity: 0, ease: "In" }, "<");
  });

  if (wide) scene("overhang", overhang);
  else
    scene("overhang", (section) => {
      const title = one(section, "[data-overhang-title]");
      if (title)
        ScrollTrigger.create({
          trigger: title,
          start: "top bottom",
          once: true,
          onEnter: () => show([{ kind: "head", els: [title] }]),
        });
    });

  scene("end", (section) => {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 30%",
          end: "bottom bottom",
          scrub: 0.5,
          ...withParts(section),
        },
      })
      .fromTo(
        one(root, "[data-last-clip]"),
        { clipPath: "inset(0% 0% 0% 0%)" },
        { clipPath: wide ? "inset(8% 22% 8% 22%)" : "inset(4% 32% 4% 32%)", ease: "none" },
        0,
      )
      .fromTo(
        one(section, "[data-end]"),
        { opacity: 0, scale: 0.75 },
        { opacity: 1, scale: 1, ease: "none" },
        0,
      );
    // Inner pages say where they are instead of how far down.
    const down = one(root, ".way-down");
    if (!down) return;
    gsap.to(down, {
      opacity: 0,
      ease: "InOut",
      scrollTrigger: { trigger: section, start: "top bottom", end: "center bottom", scrub: true },
    });
  });

  for (const el of root.querySelectorAll<HTMLElement>("[data-drift]")) {
    if (el.hasAttribute("data-wide-drift") && !wide) continue;
    const by = el.dataset.drift === "down" ? 10 : -10;
    gsap.fromTo(
      el,
      { yPercent: -by },
      {
        yPercent: by,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 125%", end: "bottom -25%", scrub: 0.5 },
      },
    );
  }
  return sideways;
}

/** The wall in front of the last house: a window in each half, one low and one high. They slide level,
    lose what stands between them and grow past the edges of the screen. */
function overhang(section: HTMLElement) {
  const wall = one(section, "[data-wall]");
  const left = one(section, "[data-wall-left]");
  const right = one(section, "[data-wall-right]");
  const view = one(section, "[data-overhang]");
  const title = one(section, "[data-overhang-title]");
  if (!wall || !left || !right || !view || !title) return;
  const window = (x1: number, x2: number, y1: number, y2: number) =>
    `polygon(0% 0%, 0% 100%, ${x1}% 100%, ${x1}% ${y1}%, ${x2}% ${y1}%, ${x2}% ${y2}%, ${x1}% ${y2}%, ${x1}% 100%, 100% 100%, 100% 0%)`;
  gsap
    .timeline({
      scrollTrigger: {
        trigger: section,
        start: "top bottom",
        end: () => `top+=${2 * innerHeight} top`,
        scrub: true,
      },
      defaults: { ease: "none", duration: 0.5 },
    })
    .fromTo(
      left,
      { clipPath: window(44.444, 98.889, 36.111, 99.074) },
      { clipPath: window(44.444, 98.889, 18.519, 81.481) },
    )
    .fromTo(
      right,
      { clipPath: window(1.111, 55.556, 0.926, 63.889) },
      { clipPath: window(1.111, 55.556, 18.519, 81.481) },
      "<",
    )
    .to(left, { clipPath: window(44.444, 100, 18.519, 81.481), duration: 0.1 })
    .to(right, { clipPath: window(0, 55.556, 18.519, 81.481), duration: 0.1 }, "<")
    .fromTo(wall, { scale: 1 }, { scale: 1.84, ease: "InOut", duration: 0.4 })
    .to(".spray--wall-left", { scale: 1.84, xPercent: -50, ease: "InOut", duration: 0.4 }, "<")
    .to(".spray--wall-right", { scale: 1.84, xPercent: 50, ease: "InOut", duration: 0.4 }, "<")
    .fromTo(
      view,
      { scale: 0.75, transformOrigin: "center top" },
      { scale: 1, ease: "InOut", duration: 0.4 },
      "<",
    )
    .set(wall, { visibility: "hidden", duration: 0 });

  const words = [{ kind: "head" as const, els: [title] }];
  ScrollTrigger.create({
    trigger: section,
    start: "30% top",
    onEnter: () => show(words),
    onLeaveBack: () => hide(words),
  });
  gsap.to(one(section, ".overhang__picture"), {
    yPercent: 25,
    ease: "none",
    scrollTrigger: { trigger: section, start: "55% top", end: "bottom top", scrub: true },
  });
}

/** Sets a heading as wide as the page. */
export function fit(root: Element) {
  const all = [...root.querySelectorAll<HTMLElement>("[data-fit]")];
  const set = () => {
    for (const el of all) {
      el.style.fontSize = "100px";
      const room = innerWidth >= WIDE ? 0.94 : 0.884;
      el.style.fontSize = `${(100 * room * innerWidth) / el.offsetWidth}px`;
    }
  };
  set();
  void document.fonts.ready.then(set);
  addEventListener("resize", set);
  return () => removeEventListener("resize", set);
}
