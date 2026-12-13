import { gsap } from "gsap";
import { HINT, LECTURES, SEASON, TITLE, TRAILER_CARD } from "./content.js";
import { onResize, viewport } from "./viewport.js";

export const CARDS = [TRAILER_CARD, ...LECTURES.slice(0, 17)];
let groundPassOf = () => 0;
export const useGroundPass = (e) => {
  groundPassOf = e.groundPass;
};
const LIST_LEFT = 770;
const LIST_TOP = 128;
const ABOUT_LEFT = 375;
const SEASON_HREF = SEASON.href;
const HINT_OPACITY = 0.3;
const HINT_OUT = 0.42;
const HINT_IN = 0.62;
const HINT_STAGGER = 0.028;
const HINT_REST = 3.4;
const HINT_FADE = 0.15;
const FIELD_TOP = 143;
const LINE = 14;
const ENTRY_PITCH = 56;
// Our word is wider than the original's: it starts earlier so that it still ends 3 px before the tag.
const TITLE_LEFT = 431;
const SEASON_TAG_LEFT = 749;
const TITLE_SIZE = 90;
const TITLE_BOTTOM = 10;
const LECTURE_COUNT = LECTURES.length;
const EXTRA_RULES = 8;
export const INTRO_AFTER_GROUND = 0.125;
const REVEAL_DELAY = 0.1;
const RULE_DURATION = 0.55;
const RULE_EASE = "power2.out";
const LINE_DURATION = 0.8;
const LINE_STAGGER = 0.04;
const LINE_EASE = "power3.out";
const TITLE_FROM = 0.9;
const TITLE_DURATION = 0.86;
const TITLE_STAGGER = 0.05;
const TITLE_EASE = "power3.out";
const ENTRIES = LECTURES.map((e, t) => ({
  ...e,
  n: String(t + 1).padStart(2, "0"),
  indent: t % 2 == 0 ? 40 : 81,
}));
const lineHeight = () => Math.max(1, Math.round(LINE * viewport.scale));
const px = (e) => Math.round(e * viewport.scale);
function buildRules(e) {
  let t = Math.ceil((LIST_TOP + LECTURE_COUNT * ENTRY_PITCH - FIELD_TOP) / LINE) + EXTRA_RULES,
    n = document.createElement("div");
  n.className = "intro__rules";
  let r = Array.from({ length: t }, () => {
    let e = document.createElement("i");
    return ((e.className = "intro__rule"), n.appendChild(e), e);
  });
  return (e.appendChild(n), { field: n, rules: r });
}
function maskLine(e, t) {
  let n = document.createElement("span");
  n.className = e ? `intro__mask-line ${e}` : "intro__mask-line";
  let r = document.createElement("i");
  return ((r.textContent = t), n.appendChild(r), n);
}
function buildList(e) {
  let t = document.createElement("div");
  t.className = "intro__list";
  let n = ENTRIES.map((e, n) => {
    let r = document.createElement("div");
    r.className = "intro__entry";
    let i = maskLine("intro__n", e.n),
      a = document.createElement("div");
    a.className = "intro__title-lines";
    let o = e.title.map((e) => {
        let t = maskLine("", e);
        return (a.appendChild(t), t);
      }),
      s = maskLine("intro__time", e.time);
    return (
      r.append(i, a, s),
      t.appendChild(r),
      { row: r, title: a, indent: e.indent, parts: [i, ...o, s].map((e) => e.firstChild) }
    );
  });
  return (e.appendChild(t), { list: t, entries: n });
}
function buildTitle(e) {
  let t = document.createElement("h1");
  t.className = "intro__title";
  let n = (e, n) => {
      let r = document.createElement("span");
      r.className = "intro__word";
      r.dataset.left = n;
      let i = [...e].map((e) => {
        let t = document.createElement("span");
        t.className = "intro__mask";
        let n = document.createElement("i");
        return ((n.textContent = e), t.appendChild(n), r.appendChild(t), n);
      });
      return (t.appendChild(r), i);
    },
    r = [...n(TITLE[0], TITLE_LEFT), ...n(TITLE[1], SEASON_TAG_LEFT)];
  return (e.appendChild(t), { title: t, letters: r });
}
function layoutIntro(e) {
  let t = lineHeight(),
    n = t * 4,
    r = px(LIST_TOP),
    i = px(LIST_LEFT),
    a = px(1419) - i;
  Object.assign(e.series.style, { left: `${px(19)}px`, top: `${r}px`, lineHeight: `${t}px` });
  Object.assign(e.about.style, { left: `${px(ABOUT_LEFT)}px`, top: `${r}px`, lineHeight: `${t}px` });
  let o = e.hint.getBoundingClientRect().height,
    s = (layoutIntro.canvas ??= document.createElement("canvas").getContext("2d"));
  s.font = getComputedStyle(e.hint).font;
  let c = s.measureText(HINT),
    l =
      (o - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 +
      c.fontBoundingBoxDescent -
      c.actualBoundingBoxDescent;
  Object.assign(e.hint.style, {
    left: `${px(19)}px`,
    top: `${Math.round(viewport.height - px(10) - o + l)}px`,
  });
  Object.assign(e.field.style, { left: `${i}px`, top: `${r + t}px`, width: `${a}px` });
  e.rules.forEach((e, n) => {
    e.style.top = `${n * t}px`;
  });
  let u = r + t + (e.rules.length - 1) * t;
  e.root.style.height = `${u + 1}px`;
  Object.assign(e.list.style, { left: `${i}px`, top: `${r}px`, width: `${a}px`, lineHeight: `${t}px` });
  e.entries.forEach((e, t) => {
    e.row.style.top = `${t * n}px`;
    e.title.style.left = `${px(e.indent)}px`;
  });
  [...e.title.querySelectorAll(".intro__word")].forEach((e) => {
    e.style.left = `${px(Number(e.dataset.left))}px`;
  });
  let d = Math.ceil(TITLE_SIZE * 1.2 * viewport.scale);
  e.title.querySelectorAll(".intro__mask").forEach((e) => {
    e.style.height = `${d}px`;
  });
  let f = e.title.querySelector(".intro__mask i");
  if (f) {
    let t = (layoutIntro.canvas ??= document.createElement("canvas").getContext("2d"));
    t.font = getComputedStyle(f).font;
    let n = t.measureText(TITLE[0].toUpperCase()),
      r =
        (d - (n.fontBoundingBoxAscent + n.fontBoundingBoxDescent)) / 2 +
        n.fontBoundingBoxAscent +
        n.actualBoundingBoxDescent;
    e.title.style.bottom = `${Math.round(TITLE_BOTTOM * viewport.scale) - (d - r)}px`;
  }
}
function buildHint(e) {
  let t = document.createElement("p");
  t.className = "intro__hint";
  let n = [...HINT].map((e) => {
    let n = document.createElement("span");
    n.className = "intro__hint-mask";
    let r = document.createElement("i");
    return ((r.textContent = e === " " ? "\xA0" : e), n.appendChild(r), t.appendChild(n), r);
  });
  return (e.appendChild(t), { hint: t, hintLetters: n });
}
function loopHint(e) {
  let t = gsap.timeline({ repeat: -1, repeatDelay: HINT_REST });
  return (
    t.to(e, { yPercent: 100, duration: HINT_OUT, ease: "power2.in", stagger: HINT_STAGGER }),
    t.set(e, { yPercent: -100 }),
    t.to(e, { yPercent: 0, duration: HINT_IN, ease: "power3.out", stagger: HINT_STAGGER }),
    t
  );
}
// The loop repeats forever in the original; it stops here once the hint has faded out.
function fadeHint(e, loop) {
  gsap.to(e, {
    opacity: 0,
    ease: "none",
    scrollTrigger: {
      trigger: document.body,
      start: "top top",
      end: () => `+=${Math.round(viewport.height * HINT_FADE)}`,
      scrub: true,
      onLeave: () => loop.pause(),
      onEnterBack: () => loop.play(),
    },
  });
}
export function initIntro() {
  let e = document.querySelector("[data-intro]");
  if (!e) return null;
  let t = e.querySelector("[data-series]"),
    n = e.querySelector("[data-about]"),
    r = e.querySelector("[data-season]");
  r && !r.querySelector("u") && r.appendChild(document.createElement("u"));
  r && SEASON_HREF && ((r.href = SEASON_HREF), (r.target = "_blank"), (r.rel = "noreferrer"));
  let { field: i, rules: a } = buildRules(e),
    { list: o, entries: s } = buildList(e),
    { title: c, letters: l } = buildTitle(e),
    { hint: u, hintLetters: d } = buildHint(e),
    f = { root: e, series: t, about: n, hint: u, field: i, rules: a, list: o, entries: s, title: c };
  layoutIntro(f);
  onResize(() => layoutIntro(f));
  let p = gsap.timeline({ paused: true }),
    m = (e) => groundPassOf(e.getBoundingClientRect().top) + REVEAL_DELAY,
    h = m(c);
  l.forEach((e, t) => {
    p.fromTo(
      e,
      { yPercent: TITLE_FROM * 100 },
      { yPercent: 0, duration: TITLE_DURATION, ease: TITLE_EASE },
      h + t * TITLE_STAGGER,
    );
  });
  a.forEach((e) => {
    p.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: RULE_DURATION, ease: RULE_EASE }, m(e));
  });
  let g = { yPercent: 100, y: 0 };
  return (
    s.forEach((e) => {
      let t = m(e.row);
      e.parts.forEach((e, n) => {
        p.fromTo(e, g, { yPercent: 0, duration: LINE_DURATION, ease: LINE_EASE }, t + n * LINE_STAGGER);
      });
    }),
    p.fromTo(t.firstElementChild, g, { yPercent: 0, duration: LINE_DURATION, ease: LINE_EASE }, m(t)),
    [...n.children].forEach((e, t) => {
      p.fromTo(
        e.firstElementChild,
        g,
        { yPercent: 0, duration: LINE_DURATION, ease: LINE_EASE },
        m(n) + t * LINE_STAGGER,
      );
    }),
    p.fromTo(
      f.hint,
      { opacity: 0 },
      { opacity: HINT_OPACITY, duration: LINE_DURATION, ease: LINE_EASE },
      m(f.hint),
    ),
    p.call(
      () => {
        fadeHint(f.hint, loopHint(d));
      },
      null,
      ">",
    ),
    p
  );
}
