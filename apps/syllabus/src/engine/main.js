// The original's entry: a phone gets the stub, anything else the page, built once fonts are in.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initAbout } from "./about.js";
import { initBlockOne, initBlockThree, initBlockTwo } from "./blocks.js";
import { initFinale } from "./finale.js";
import { sleepWhenIdle } from "./frames.js";
import { initGridLines } from "./grid-lines.js";
import { initHeader, usePreloader } from "./header.js";
import { initInterlude } from "./interlude.js";
import { INTRO_AFTER_GROUND, initIntro, useGroundPass } from "./intro.js";
import { initMedia } from "./media.js";
import { groundStartsAt, initPreloader, preloader } from "./preloader.js";
import { scroll, startScroll, startSmoothScroll, stopScroll } from "./scroll.js";
import { initStory } from "./story.js";
import { initStub, isStub, watchStub } from "./stub.js";
import { initTrailer } from "./trailer.js";
import { watchViewport } from "./viewport.js";

gsap.registerPlugin(ScrollTrigger);
usePreloader(preloader);
useGroundPass(preloader);
"scrollRestoration" in history && ScrollTrigger.clearScrollMemory("manual");
window.scrollTo(0, 0);
watchViewport();
isStub() ? (initStub(), loaded()) : start();
// The site bar waits for the preloader (routes/__root.tsx).
function loaded() {
  delete document.documentElement.dataset.loading;
}
function start() {
  startSmoothScroll();
  document.fonts.ready.then(() => {
    window.scrollTo(0, 0);
    scroll.lenis?.scrollTo(0, { immediate: true });
    stopScroll();
    let e = initPreloader(),
      t = initIntro();
    t && e.add(t.paused(false), groundStartsAt() + INTRO_AFTER_GROUND);
    document.documentElement.classList.add("is-up");
    performance.mark?.("syllabus:up");
    let n = document.querySelector(".page");
    initBlockOne(n);
    let r = initStory(n),
      i = initBlockTwo(n);
    initInterlude(n);
    initBlockThree(n);
    initAbout(n);
    initFinale(n);
    ScrollTrigger.refresh();
    initMedia();
    initTrailer();
    initGridLines(n, { from: r.telling.trigger, until: i.root });
    e.then(() => {
      initHeader();
      loaded();
      startScroll();
      sleepWhenIdle();
      watchStub(stopScroll, startScroll);
    });
  });
}
