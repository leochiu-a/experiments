import { startClock } from "./clock.js";
import { cloneDefaults } from "./config.js";
import { o6 } from "./ease.js";
import { knockoutPills } from "./knockout.js";
import { splitLines } from "./lines.js";
import { playOnClicks, SwitchSound } from "./sound.js";

const { gsap } = window;

const REVEAL = { from: 102, duration: 1.4, ease: o6, step: 0.1, globe: 3 };

const isBack = (() => {
  try {
    return performance.getEntriesByType("navigation")[0].type === "back_forward";
  } catch {
    return false;
  }
})();

const stage = document.querySelector("[data-stage]");

knockoutPills([...document.querySelectorAll(".menu .pill")]);
document.querySelectorAll("[data-clock]").forEach(startClock);
playOnClicks(new SwitchSound(cloneDefaults().sound));

async function boot() {
  await document.fonts.ready;

  const steps = [];
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    const base = Number(el.dataset.reveal);
    splitLines(el).forEach((inner, i) => (steps[base + i] ||= []).push(inner));
  });
  document
    .querySelectorAll("[data-reveal-block]")
    .forEach((el) => (steps[Number(el.dataset.revealBlock)] ||= []).push(el));
  const inners = steps.flat();
  const masks = inners.map((inner) => inner.parentElement);
  gsap.set(inners, { yPercent: REVEAL.from });
  gsap.set(masks, { visibility: "hidden" });
  const globes = [...document.querySelectorAll(".c-globe")];
  if (!isBack) gsap.set(globes, { opacity: 0 });
  stage.classList.add("is-ready");

  window.pageTransition.enter();
  gsap.set(masks, { visibility: "" });
  if (isBack) {
    gsap.set(inners, { yPercent: 0 });
    masks.forEach((m) => m.classList.add("is-in"));
    return;
  }
  steps.forEach((items, i) =>
    gsap.to(items, {
      yPercent: 0,
      duration: REVEAL.duration,
      ease: REVEAL.ease,
      delay: i * REVEAL.step,
      onComplete: () => items.forEach((inner) => inner.parentElement.classList.add("is-in")),
    }),
  );
  gsap.to(globes, {
    opacity: 1,
    duration: REVEAL.duration,
    ease: REVEAL.ease,
    delay: REVEAL.globe * REVEAL.step,
  });
}

boot();
