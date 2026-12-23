import type { SpriteName } from "@/lib/sprites";
import { film } from "./film";
import { gsap } from "./gsap";
import { setStay } from "./stay";
import { layersOf } from "./weave";

// What scrolling does to each part of the page. Woven scenes are moved by tweening their layers.

const seen = { start: "top bottom", end: "bottom top", scrub: true };

export function scenes(root: HTMLElement, wide: boolean) {
  const one = <T extends Element = HTMLElement>(q: string) => root.querySelector<T>(q);
  const scene = (name: string) => one<HTMLCanvasElement>(`canvas[data-scene=${name}]`);
  const layer = (name: string, sprite: SpriteName, nth = 0) => {
    const canvas = scene(name);
    return canvas ? layersOf(canvas).filter((l) => l.sprite === sprite)[nth] : undefined;
  };
  /** Birds cross, rest out of sight, and cross again. */
  const birds = (name: string, vars: gsap.TweenVars = {}) => {
    const it = layer(name, "birds");
    if (it)
      gsap.to(it, {
        x: 104,
        duration: wide ? 7 : 5,
        ease: "none",
        repeat: -1,
        repeatDelay: 4,
        delay: 2,
        ...vars,
      });
  };
  /** Clouds and hills move against the page while their scene passes. */
  const pass = (
    name: string,
    sprite: SpriteName,
    to: gsap.TweenVars,
    nth = 0,
    trigger: Element | null = scene(name),
  ) => {
    const it = layer(name, sprite, nth);
    if (it && trigger) gsap.to(it, { ...to, ease: "none", scrollTrigger: { trigger, ...seen } });
  };
  const grow = (name: string) => {
    const canvas = scene(name);
    if (!canvas) return;
    for (const it of layersOf(canvas).filter((l) => l.at === 0))
      gsap.to(it, {
        at: 1,
        duration: 3.2,
        ease: "Out",
        scrollTrigger: { trigger: canvas, start: "top 70%", once: true },
      });
  };

  let stop = () => {};
  const hero = one("[data-hero]");
  if (hero) {
    const view = one("[data-view]");
    const canvas = one<HTMLCanvasElement>("[data-film]");
    const whole = { trigger: hero, start: "top top", end: "bottom bottom" };
    if (wide && canvas) {
      const draw = film(canvas);
      const at = { v: 0 };
      // Drawn from the ticker: a frame that arrives late still gets its turn.
      const tick = () => {
        if (hero.getBoundingClientRect().bottom > 0) draw(at.v);
      };
      gsap.ticker.add(tick);
      stop = () => gsap.ticker.remove(tick);
      gsap.to(at, { v: 1, ease: "none", scrollTrigger: { ...whole, end: "75% bottom", scrub: 0.25 } });
      gsap
        .timeline({ scrollTrigger: { ...whole, scrub: true }, defaults: { ease: "none" } })
        .to("[data-hero-top]", { yPercent: -100, scale: 0.5, opacity: 0, duration: 0.3 }, 0)
        .to("[data-hero-text]", { opacity: 0, duration: 0.1 }, 0.62)
        .set("[data-hero-text]", { visibility: "hidden" }, 0.72)
        .to(view, { scale: 0.3, duration: 0.26 }, 0.62)
        .to(view, { scale: 0.3, duration: 0.12 }, 0.88);
    }
    pass("heroOver", "hill", { black: wide ? 0.32 : 0.25, white: 1.15 });
    pass("heroOver", "clouda", { x: -30 });
    pass("heroBehind", "cloudb", { x: 60 });
    birds("heroOver");
    birds("heroBehind", { delay: 7 });
  }
  grow("prologue");
  birds("about");
  const owl = layer("about", "owl");
  if (owl) gsap.to(owl, { x: -40, y: 10, duration: 8, ease: "none", delay: 3, repeat: -1, repeatDelay: 7 });

  const stay = one("[data-stay]");
  if (stay) setStay(stayScene(stay, wide));

  pass("ricks", "ricks", { black: 0.3, white: 1 });
  pass("keeperOver", "clouda", { x: 62 });
  pass("keeperBehind", "cloudb", { x: -28 });
  pass("keeperBehind", "clouda", { x: 10 });
  birds("keeperBehind");
  pass("river", "boat", { x: wide ? 44 : 30 });
  pass("river", "crossing", { x: wide ? 30 : -10 });
  birds("letters");
  birds("lost");

  for (const el of root.querySelectorAll("[data-drift] > *"))
    gsap.fromTo(
      el,
      { yPercent: -9 },
      { yPercent: 9, ease: "none", scrollTrigger: { trigger: el.parentElement, ...seen } },
    );

  const end = one("[data-end]");
  if (end)
    gsap.fromTo(
      "[data-end-in]",
      { scale: 2 },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: end, start: "top bottom", end: "bottom bottom", scrub: true },
      },
    );
  return () => {
    stop();
    setStay();
  };

  function stayScene(box: HTMLElement, wide: boolean) {
    const moon = layer("moon", "moon");
    const flock = layer("moon", "flock");
    const owl = layer("moon", "owl");
    const title = one("[data-stay-title]");
    const row = one("[data-stay-row]");
    // Heights in windows: the moon has two of them, the cards the rest.
    const story = gsap.timeline({
      scrollTrigger: {
        trigger: box,
        start: "top 60%",
        end: () => `top+=${innerHeight * (wide ? 2.1 : 1.5)} top`,
        scrub: true,
        invalidateOnRefresh: true,
      },
      defaults: { ease: "none" },
    });
    if (moon)
      story
        .fromTo(moon, { black: 0.55, white: 1.1 }, { black: 0.05, white: 0.8, duration: 0.3 }, 0)
        .to(
          moon,
          { x: wide ? -45 : -200, y: -52, w: wide ? 190 : 500, h: 230, duration: 0.36, ease: "In" },
          0.3,
        )
        .to(moon, { black: -0.4, white: 0.02, duration: 0.24 }, 0.46);
    if (flock)
      story
        .fromTo(flock, { black: 0.6, white: 1.2 }, { black: 0.08, white: 0.72, duration: 0.3 }, 0.05)
        .to(flock, { x: 150, y: 90, w: 200, duration: 0.34, ease: "In" }, 0.3);
    if (owl) story.fromTo(owl, { x: 110 }, { x: -60, y: -10, duration: 0.6 }, 0.08);
    story
      .set(scene("moon"), { autoAlpha: 0 }, 0.72)
      .fromTo(title, { scale: 0 }, { scale: 1, duration: 0.3, ease: "Out" }, 0.42)
      .to({}, { duration: 0.02 }, 0.98);

    const branch = layer("stay", "branch");
    const knoll = layer("stay", "knoll");
    if (knoll)
      gsap.fromTo(
        knoll,
        { white: -0.6, black: 0.02 },
        {
          black: 0.86,
          white: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: box,
            start: () => `top+=${innerHeight * 1.9} top`,
            end: "+=60%",
            scrub: true,
          },
        },
      );
    if (branch) {
      Object.assign(branch, { black: 0.9, white: 0.3 });
      gsap.to(branch, {
        at: 1,
        ease: "none",
        scrollTrigger: {
          trigger: box,
          start: () => `top+=${innerHeight * 1.9} top`,
          end: "+=120%",
          scrub: true,
        },
      });
    }
    birds("stay");
    if (!wide || !row) return undefined;

    const from = () => box.offsetTop + innerHeight * 2.2;
    const to = () => box.offsetTop + box.offsetHeight - innerHeight;
    // On past the last card, so that it too goes by before the page moves on.
    const far = () => row.scrollWidth + innerWidth / 2;
    const slide = gsap.to(row, {
      x: () => -far(),
      ease: "none",
      scrollTrigger: { start: from, end: to, scrub: true, invalidateOnRefresh: true },
    });
    gsap.to(title, {
      opacity: 0,
      ease: "none",
      scrollTrigger: { start: () => from() + innerHeight * 0.75, end: "+=60%", scrub: true },
    });
    for (const card of row.children as HTMLCollectionOf<HTMLElement>) {
      const { tilt = "0", rise = "0" } = card.dataset;
      gsap.fromTo(
        card,
        { rotate: Number(tilt), yPercent: Number(rise) },
        {
          rotate: -Number(tilt),
          yPercent: -Number(rise),
          ease: "none",
          scrollTrigger: {
            trigger: card,
            containerAnimation: slide,
            start: "left right",
            end: "right left",
            scrub: true,
          },
        },
      );
    }
    return (card: Element) => {
      const { offsetLeft, offsetWidth } = card as HTMLElement;
      // The row starts one window to the right.
      const x = offsetLeft + offsetWidth / 2 + innerWidth / 2;
      return from() + (x / far()) * (to() - from());
    };
  }
}
