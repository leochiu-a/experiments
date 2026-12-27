import { gsap, UNDRAWN } from "./gsap";

/** What the scroll drives. Returns the tween that pulls the sideways row, where there is one. */
export function scenes(page: HTMLElement, wide: boolean): gsap.core.Tween | undefined {
  const one = (selector: string) => page.querySelector<HTMLElement>(selector);
  const scrub = (trigger: Element, start: string, end: string) => ({
    trigger,
    start,
    end,
    scrub: true,
    invalidateOnRefresh: true,
  });

  // The first screen becomes a small dark photograph with a message running behind it, and a trail is laid over it.
  const hero = one("[data-hero]");
  if (hero) {
    const card = one("[data-card]");
    const box = scrub(hero, "top top", "bottom bottom");
    gsap
      .timeline({ scrollTrigger: box })
      .to(card, { scale: wide ? 0.36 : 0.66, y: wide ? 0 : "-7svh", ease: "power1.out", duration: 1 }, 0)
      .to(one("[data-shade]"), { opacity: 1, ease: "power1.in", duration: 0.8 }, 0.1)
      .to(one("[data-hero-ui]"), { autoAlpha: 0, duration: 0.12, ease: "none" }, 0)
      .fromTo(one("[data-sign]"), UNDRAWN, { strokeDashoffset: 0, duration: 0.5, ease: "none" }, 0.5);
  }

  for (const line of page.querySelectorAll<SVGPathElement>("[data-lay]"))
    gsap.fromTo(line, UNDRAWN, {
      strokeDashoffset: 0,
      duration: 1.6,
      ease: "power2.inOut",
      scrollTrigger: { trigger: line.ownerSVGElement!, start: "top 75%", once: true },
    });

  // The row starts to move while its section is still coming up, and is held until its end.
  const across = one("[data-across]");
  const row = one("[data-row]");
  let pull: gsap.core.Tween | undefined;
  if (across && row && wide) {
    const far = () => row.scrollWidth - innerWidth;
    const size = () => void (across.style.height = `${far() + innerHeight}px`);
    size();
    pull = gsap.to(row, {
      x: () => -far(),
      ease: "none",
      scrollTrigger: { ...scrub(across, "top bottom", "bottom bottom"), onRefreshInit: size },
    });
    for (const img of row.querySelectorAll("img"))
      gsap.fromTo(
        img,
        { xPercent: -5 },
        {
          xPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: img,
            containerAnimation: pull,
            start: "left right",
            end: "right left",
            scrub: true,
          },
        },
      );
  } else {
    for (const img of page.querySelectorAll("[data-row] img"))
      gsap.fromTo(
        img,
        { yPercent: -5 },
        { yPercent: 5, ease: "none", scrollTrigger: scrub(img.parentElement!, "top bottom", "bottom top") },
      );
  }

  // Two animals come in from the sides and stop before they meet.
  const sides = one("[data-sides]");
  if (sides)
    for (const [i, el] of sides.querySelectorAll("[data-side]").entries())
      gsap.fromTo(
        el,
        { xPercent: i ? 75 : -75 },
        { xPercent: 0, ease: "power2.out", scrollTrigger: scrub(sides, "top bottom", "top top") },
      );

  for (const el of page.querySelectorAll<HTMLElement>("[data-drift]")) {
    const by = Number(el.dataset.drift);
    gsap.fromTo(
      el,
      { yPercent: by },
      { yPercent: -by, ease: "none", scrollTrigger: scrub(el.parentElement!, "top bottom", "bottom top") },
    );
  }

  // The dark section ends in a curve that flattens as it leaves.
  const curve = one("[data-curve]");
  if (curve)
    gsap.fromTo(
      curve,
      { scaleY: 1 },
      { scaleY: 0, ease: "none", scrollTrigger: scrub(curve, "top bottom", "top 10%") },
    );

  const fan = one("[data-fan]");
  if (fan) unfold(fan, wide);

  const course = one("[data-course]");
  if (course)
    gsap.fromTo(course.querySelectorAll("[data-lane]"), UNDRAWN, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: scrub(course, "top 70%", "center 45%"),
    });

  return pull;
}

/** Seven cards rise as one pile and open like a hand of cards; the one under the pointer pushes the others away. */
function unfold(fan: HTMLElement, wide: boolean) {
  const cards = [...fan.children] as HTMLElement[];
  const middle = (cards.length - 1) / 2;
  const place = (i: number, over: number | null = null) => {
    const away = i - middle;
    const far = Math.abs(away);
    const push = over === null || over === i ? 0 : Math.sign(i - over) * (18 / (Math.abs(i - over) + 0.6));
    return {
      xPercent: away * (wide ? 62 - far * 3 : 33) + push,
      yPercent: far * far * 4.2 - (over === i ? 5 : 0),
      rotation: away * 6.5 + push * 0.12,
      scale: 1 - far * 0.07 + (over === i ? 0.04 : 0),
    };
  };
  cards.forEach((card, i) => {
    gsap.set(card, { zIndex: 10 - Math.abs(i - middle), xPercent: 0, yPercent: 60, rotation: 0, scale: 0.8 });
    gsap.to(card, {
      ...place(i),
      duration: 1.3,
      ease: "elastic.out(1, 0.75)",
      delay: Math.abs(i - middle) * 0.05,
      scrollTrigger: { trigger: fan, start: "top 72%", once: true },
    });
  });
  const settle = (over: number | null) =>
    cards.forEach((card, i) =>
      gsap.to(card, { ...place(i, over), duration: 0.7, ease: "back.out(1.6)", overwrite: true }),
    );
  // Assigned, not added: rebuilt at another width, the new layout takes over.
  cards.forEach((card, i) => (card.onpointerenter = wide ? () => settle(i) : null));
  fan.onpointerleave = wide ? () => settle(null) : null;
}
