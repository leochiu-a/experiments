import { gsap } from "gsap";
import { TRAILER_FILM } from "./content.js";
import { startScroll, stopScroll } from "./scroll.js";

const TRAILER_SRC = TRAILER_FILM;
const TRAILER_DURATION = 0.7;
const TRAILER_EASE = "power3.inOut";
const CURSOR_X = 14;
const CURSOR_Y = 10;
let trailer = null;
let trailerOpen = false;
function buildTrailer() {
  let e = document.createElement("div");
  e.className = "trailer";
  e.hidden = true;
  let t = document.createElement("video");
  t.className = "trailer__film";
  t.src = TRAILER_SRC;
  t.playsInline = true;
  t.preload = "none";
  e.appendChild(t);
  let n = document.createElement("span");
  n.className = "trailer__cursor";
  n.hidden = true;
  document.body.append(e, n);
  trailer = { stage: e, film: t, word: n };
}
function moveCursor(e) {
  gsap.set(trailer.word, { x: e.clientX + CURSOR_X, y: e.clientY + CURSOR_Y });
}
function sayCursor(e, t) {
  trailer.word.textContent = e;
  trailer.word.classList.toggle("trailer__cursor--white", !!t);
}
function showCursor(e) {
  trailer.word.hidden = !e;
  e
    ? window.addEventListener("pointermove", moveCursor)
    : window.removeEventListener("pointermove", moveCursor);
}
function openTrailer() {
  trailerOpen ||
    ((trailerOpen = true),
    (document.documentElement.dataset.film = ""),
    (trailer.stage.hidden = false),
    stopScroll(),
    (trailer.film.currentTime = 0),
    (trailer.film.muted = false),
    trailer.film.play().catch(() => {}),
    sayCursor("(Close)", true),
    gsap.fromTo(
      trailer.stage,
      { yPercent: -100, y: 0 },
      { yPercent: 0, duration: TRAILER_DURATION, ease: TRAILER_EASE },
    ));
}
function closeTrailer() {
  trailerOpen &&
    ((trailerOpen = false),
    trailer.film.pause(),
    sayCursor("(Play)", false),
    gsap.to(trailer.stage, {
      yPercent: -100,
      duration: TRAILER_DURATION,
      ease: TRAILER_EASE,
      onComplete: () => {
        trailer.stage.hidden = true;
        delete document.documentElement.dataset.film;
        trailer.film.currentTime = 0;
        startScroll();
        trailer.over || showCursor(false);
      },
    }));
}
export function initTrailer() {
  let e = document.querySelector("[data-trailer]");
  return e
    ? (buildTrailer(),
      e.addEventListener("pointerenter", () => {
        trailer.over = true;
        !trailerOpen && (sayCursor("(Play)", false), showCursor(true));
      }),
      e.addEventListener("pointerleave", () => {
        trailer.over = false;
        trailerOpen || showCursor(false);
      }),
      e.addEventListener("click", openTrailer),
      trailer.stage.addEventListener("click", (e) => {
        if (e.target === trailer.film) {
          trailer.film.paused ? trailer.film.play().catch(() => {}) : trailer.film.pause();
          sayCursor(trailer.film.paused ? "(Play)" : "(Pause)", true);
          return;
        }
        closeTrailer();
      }),
      trailer.film.addEventListener("pointerenter", () => {
        trailerOpen && sayCursor(trailer.film.paused ? "(Play)" : "(Pause)", true);
      }),
      trailer.film.addEventListener("pointerleave", () => {
        trailerOpen && sayCursor("(Close)", true);
      }),
      window.addEventListener("keydown", (e) => {
        e.key === "Escape" && closeTrailer();
      }),
      { stage: trailer.stage })
    : null;
}
