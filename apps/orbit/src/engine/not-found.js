import { BlurTitle } from "./blur-title.js";
import { startClock } from "./clock.js";
import { cloneDefaults } from "./config.js";
import { o6 } from "./ease.js";
import { splitLines } from "./lines.js";
import { isMobile } from "./mobile.js";
import { playOnClicks, SwitchSound } from "./sound.js";

const { gsap } = window;

const REVEAL = { from: 102, duration: 1.4, ease: o6, step: 0.1 };
const MOUSE = { duration: 0.7 };
const GREEN = [206 / 255, 228 / 255, 159 / 255];
const KEY_BACK = "back";

const isBack = (() => {
  try {
    return performance.getEntriesByType("navigation")[0].type === "back_forward";
  } catch {
    return false;
  }
})();

const root = document.documentElement;
const back = document.querySelector("[data-back]");
try {
  const prev = sessionStorage.getItem(KEY_BACK);
  if (prev && new URL(prev).origin === location.origin) back.href = prev;
} catch {}

document.querySelectorAll("[data-clock]").forEach(startClock);
playOnClicks(new SwitchSound(cloneDefaults().sound));

function createTitle(lineEls) {
  if (isMobile()) return null;
  let title;
  try {
    title = new BlurTitle(document.querySelector("[data-gl]"), lineEls, GREEN);
  } catch {
    return null;
  }
  root.classList.add("has-gl");
  if (!isBack) title.lines.forEach((l) => Object.assign(l, { masked: true, y: REVEAL.from }));

  let block = null;
  let inside = false;
  const measure = () => {
    const rects = lineEls.map((el) => el.getBoundingClientRect());
    block = {
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
      top: Math.min(...rects.map((r) => r.top)),
      bottom: Math.max(...rects.map((r) => r.bottom)),
    };
    const boxes = lineEls.map((el) => el.querySelector(".line").getBoundingClientRect());
    const top = boxes[0].top;
    const unit = parseFloat(getComputedStyle(lineEls[1]).fontSize) / 240;
    const shift = innerWidth / 2 - 720 * unit;
    title.layout(
      { left: 0, top, width: innerWidth, height: boxes[boxes.length - 1].bottom - top, unit, shift },
      boxes,
    );
  };
  measure();
  addEventListener("resize", measure);

  addEventListener("mousemove", (e) => {
    title.target.x = e.clientX;
    title.target.y = innerHeight - e.clientY;
    inside =
      e.clientX >= block.left &&
      e.clientX <= block.right &&
      e.clientY >= block.top &&
      e.clientY <= block.bottom;
  });
  document.addEventListener("mouseout", (e) => {
    if (!e.relatedTarget) inside = false;
  });
  gsap.ticker.add(() => {
    title.render();
    gsap.to(title.mouse, { 0: title.target.x, 1: title.target.y, duration: MOUSE.duration });
    gsap.to(title.strength, { value: inside ? 1 : 0, duration: MOUSE.duration });
  });
  return title;
}

async function boot() {
  await document.fonts.ready;

  const lineEls = [...document.querySelectorAll(".nf-line")];
  const steps = [];
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    const base = Number(el.dataset.reveal);
    splitLines(el).forEach((inner, i) => (steps[base + i] ||= []).push(inner));
  });
  const title = createTitle(lineEls);
  const glLine = (inner) => (title ? title.lines[lineEls.indexOf(inner.closest(".nf-line"))] : undefined);

  if (!isBack)
    gsap.set(
      steps.flat().filter((inner) => !glLine(inner)),
      { yPercent: REVEAL.from },
    );
  root.classList.add("nf-ready");
  window.pageTransition.enter();
  if (isBack) {
    steps.flat().forEach((inner) => inner.parentElement.classList.add("is-in"));
    return;
  }

  steps.forEach((group, k) => {
    const inners = group.filter((inner) => !glLine(inner));
    const lines = group.map(glLine).filter(Boolean);
    const tween = { duration: REVEAL.duration, ease: REVEAL.ease, delay: k * REVEAL.step };
    if (inners.length) gsap.to(inners, { yPercent: 0, ...tween });
    if (lines.length) gsap.to(lines, { y: 0, ...tween });
    gsap.delayedCall(tween.delay + tween.duration, () => {
      group.forEach((inner) => inner.parentElement.classList.add("is-in"));
      lines.forEach((l) => (l.masked = false));
    });
  });
}

boot();
