import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ABOUT_COPY, ABOUT_LINK, ABOUT_ROWS, ABOUT_WORD, CREDITS, RIGHTS, RIGHTS_LINK } from "./content.js";
import { onResize, viewport } from "./viewport.js";

const COPY_LEFT = 110;
const COPY_TOP = 406;
const TABLE_LEFT = 770;
const TABLE_RIGHT = 1420;
const RULES_TOP = 421;
const RULE_COUNT = 15;
const RULE_PITCH = 14;
const ROW_TOPS = [406, 462, 518, 574];
const CREDITS_LEFT = 770;
const CREDIT_TOPS = [687, 730, 773];
const RIGHTS_TOP = 787;
const ABOUT_FOOT = 810;
const ABOUT_TAIL = 110;
const ABOUT_SIZE = 12;
const ABOUT_LEADING = 1.2;
const ROW_RULES = ROW_TOPS.map((e) => Math.ceil((e + ABOUT_SIZE * ABOUT_LEADING - RULES_TOP) / RULE_PITCH));
// Where each row's three lines start, and how wide they run.
const ROW_COLUMNS = [
  { at: 810, wide: 133 },
  { at: 851, wide: 111 },
  { at: 810, wide: 141 },
  { at: 851, wide: 164 },
];
const CLIMB_DURATION = 0.7;
const CLIMB_STAGGER = 0.035;
const CLIMB_EASE = "power3.out";
const ABOUT_WORD_DURATION = 0.55;
const TITLE_RIDE = 150;
const aboutPx = (e) => Math.round(e * viewport.scale);
export const finaleNudge = () => 8.600000000000023;
const fromFoot = (e) => viewport.height - aboutPx(ABOUT_FOOT - e);
let about = null;
let aboutTimeline = null;
function aboutLine(e, t) {
  let n = document.createElement("span");
  n.className = t ? "about__line about__line--quiet" : "about__line";
  let r = document.createElement("i");
  return ((r.textContent = e), n.appendChild(r), n);
}
function aboutLink({ say: e, href: t }, n) {
  let r = document.createElement("a");
  r.className = n ? "about__link about__link--ruled" : "about__link";
  r.href = t;
  r.target = "_blank";
  r.rel = "noreferrer";
  let i = document.createElement("i");
  i.textContent = e;
  let a = document.createElement("u");
  if (n) {
    let e = document.createElement("span");
    e.className = "about__line";
    e.appendChild(i);
    r.append(e, a);
  } else r.append(i, a);
  return r;
}
function buildAboutWord() {
  let e = document.querySelector(".intro__title");
  if (!e) return null;
  let t = e.querySelector(".intro__word");
  if (!t) return null;
  let n = document.createElement("span");
  return (
    (n.className = "intro__mask about__about"),
    {
      word: n,
      grids: t,
      letters: [...`${ABOUT_WORD} `].map((e) => {
        let t = document.createElement("span");
        t.className = "intro__mask";
        let r = document.createElement("i");
        return ((r.textContent = e === " " ? "\xA0" : e), t.appendChild(r), n.appendChild(t), r);
      }),
      placed: false,
    }
  );
}
function buildAbout(e) {
  let t = document.createElement("section");
  t.className = "about";
  let n = document.createElement("div");
  n.className = "about__stage";
  let r = document.createElement("div");
  r.className = "about__copy";
  r.appendChild(aboutLine("About Project:", true));
  let i = [];
  ABOUT_COPY.forEach((e, t) => {
    if (e === "") {
      let e = document.createElement("span");
      e.className = "about__line about__gap";
      r.appendChild(e);
      return;
    }
    let n = aboutLine(e);
    if (t === 0) {
      let t = n.firstElementChild;
      t.textContent = e.slice(ABOUT_LINK.word.length);
      t.prepend(aboutLink({ say: ABOUT_LINK.word, href: ABOUT_LINK.href }));
    }
    r.appendChild(n);
    i.push(n.firstElementChild);
  });
  n.appendChild(r);
  let a = document.createElement("div");
  a.className = "about__rules";
  for (let e = 0; e < RULE_COUNT; e++) a.appendChild(document.createElement("i"));
  n.appendChild(a);
  let o = document.createElement("div");
  o.className = "about__table";
  let s = ABOUT_ROWS.map((e) => {
    let t = document.createElement("div");
    t.className = "about__row";
    t.dataset.n = e.n;
    let n = document.createElement("span");
    n.className = "about__n";
    n.appendChild(aboutLine(e.n));
    let r = document.createElement("div");
    r.className = "about__said";
    let i = e.lines.map((e) => {
        let t = aboutLine(e);
        return (r.appendChild(t), t.firstElementChild);
      }),
      a = document.createElement("span");
    a.className = "about__to";
    a.appendChild(aboutLink(e, true));
    let s = document.createElement("a");
    return (
      (s.className = "about__hit"),
      (s.href = e.href),
      (s.target = "_blank"),
      (s.rel = "noreferrer"),
      s.setAttribute("aria-label", e.say),
      t.append(n, r, a, s),
      o.appendChild(t),
      { el: t, n, said: r, to: a, hit: s, lines: i }
    );
  });
  n.appendChild(o);
  let c = document.createElement("div");
  c.className = "about__credits";
  let l = CREDITS.map(([e, t]) => {
    let n = document.createElement("div");
    n.className = "about__credit";
    let r = aboutLine(e, true),
      i = aboutLine(t);
    return (n.append(r, i), c.appendChild(n), [r.firstElementChild, i.firstElementChild]);
  });
  n.appendChild(c);
  let u = document.createElement("div");
  u.className = "about__rights";
  let d = aboutLine(RIGHTS);
  d.firstElementChild.appendChild(aboutLink({ say: RIGHTS_LINK.word, href: RIGHTS_LINK.href }));
  u.appendChild(d);
  n.appendChild(u);
  t.appendChild(n);
  e.appendChild(t);
  about = {
    section: t,
    stage: n,
    copy: r,
    rules: a,
    table: o,
    rows: s,
    credits: c,
    rights: u,
    header: buildAboutWord(),
    climbers: [
      r.firstElementChild.firstElementChild,
      ...i,
      ...s.flatMap((e) => [e.n.firstElementChild.firstElementChild, ...e.lines, e.to.querySelector("i")]),
      ...l.flat(),
      d.firstElementChild,
    ],
  };
}
function layoutAbout() {
  let e = viewport.height;
  about.section.style.height = `${e + aboutPx(ABOUT_TAIL)}px`;
  about.stage.style.height = `${e}px`;
  let t = ABOUT_SIZE * viewport.scale;
  about.stage.style.setProperty("--about-size", `${t}px`);
  about.stage.style.setProperty("--about-line", `${t * ABOUT_LEADING}px`);
  Object.assign(about.copy.style, {
    left: `${aboutPx(COPY_LEFT)}px`,
    top: `${fromFoot(COPY_TOP)}px`,
    width: `${aboutPx(279)}px`,
  });
  let n = aboutPx(TABLE_LEFT);
  if (
    (Object.assign(about.rules.style, {
      left: `${n}px`,
      top: `${fromFoot(RULES_TOP)}px`,
      width: `${aboutPx(1419) - n}px`,
    }),
    about.rules.querySelectorAll("i").forEach((e, t) => {
      e.style.top = `${aboutPx(t * RULE_PITCH)}px`;
    }),
    about.rows.forEach(({ el: e, n: t, said: n, to: r }, i) => {
      e.style.top = `${fromFoot(ROW_TOPS[i])}px`;
      t.style.left = `${aboutPx(TABLE_LEFT)}px`;
      Object.assign(n.style, {
        left: `${aboutPx(ROW_COLUMNS[i].at)}px`,
        width: `${aboutPx(ROW_COLUMNS[i].wide)}px`,
      });
      r.style.right = `${viewport.width - aboutPx(TABLE_RIGHT)}px`;
      let a = r.querySelector("u"),
        o = fromFoot(ROW_TOPS[i]),
        s = fromFoot(RULES_TOP) + aboutPx(ROW_RULES[i] * RULE_PITCH);
      a.style.top = `${s - o}px`;
      Object.assign(about.rows[i].hit.style, {
        left: `${aboutPx(TABLE_LEFT)}px`,
        right: `${viewport.width - aboutPx(TABLE_RIGHT)}px`,
        top: "0px",
        height: `${fromFoot(RULES_TOP) + aboutPx((ROW_RULES[i] + 2) * RULE_PITCH) - o}px`,
      });
    }),
    Object.assign(about.credits.style, { left: `${aboutPx(CREDITS_LEFT)}px`, top: `${fromFoot(0)}px` }),
    [...about.credits.children].forEach((e, t) => {
      e.style.top = `${fromFoot(CREDIT_TOPS[t]) - fromFoot(0)}px`;
    }),
    Object.assign(about.rights.style, {
      right: `${viewport.width - aboutPx(TABLE_RIGHT)}px`,
      top: `${fromFoot(RIGHTS_TOP)}px`,
    }),
    about.header?.placed && ((about.push = measureWord(about.header.word)), aboutTimeline))
  ) {
    let e = aboutTimeline.progress();
    aboutTimeline.invalidate();
    aboutTimeline.progress(e);
  }
}
const CLIMB_FROM = { yPercent: 100, y: 0 };
function measureWord(e) {
  let t = e.style.width;
  e.style.width = "auto";
  let n = e.getBoundingClientRect().width;
  return ((e.style.width = t || "0px"), n);
}
function hideAbout() {
  gsap.set(about.climbers, CLIMB_FROM);
  about.header &&
    (gsap.set(about.header.letters, CLIMB_FROM),
    (about.header.word.style.width = "0px"),
    (about.header.word.style.marginRight = "0px"));
}
function placeAboutWord() {
  let e = about.header;
  e &&
    !e.placed &&
    (e.grids.insertBefore(e.word, e.grids.firstChild), (e.placed = true), (about.push = measureWord(e.word)));
}
function aboutReveal() {
  placeAboutWord();
  let e = gsap.timeline({ paused: true });
  return (
    e.fromTo(
      about.climbers,
      CLIMB_FROM,
      { yPercent: 0, duration: CLIMB_DURATION, ease: CLIMB_EASE, stagger: CLIMB_STAGGER },
      0,
    ),
    about.header &&
      e
        .fromTo(
          about.header.word,
          { width: 0, marginRight: 0 },
          {
            width: () => about.push,
            marginRight: "-0.06em",
            duration: ABOUT_WORD_DURATION,
            ease: "power2.inOut",
          },
          0,
        )
        .fromTo(
          about.header.letters,
          CLIMB_FROM,
          { yPercent: 0, duration: CLIMB_DURATION, ease: CLIMB_EASE, stagger: CLIMB_STAGGER },
          ABOUT_WORD_DURATION,
        ),
    e
  );
}
function showAbout() {
  aboutTimeline ||= aboutReveal();
  aboutTimeline.play();
}
function hideAboutBack() {
  aboutTimeline && aboutTimeline.reverse();
}
function lightRows() {
  about.rows.forEach((e) => {
    let t = e.el.dataset.n;
    e.hit.addEventListener("mouseenter", () => {
      about.stage.dataset.lit = t;
    });
    e.hit.addEventListener("mouseleave", () => {
      delete about.stage.dataset.lit;
    });
  });
}
export function initAbout(e) {
  buildAbout(e);
  layoutAbout();
  hideAbout();
  lightRows();
  onResize(() => {
    layoutAbout();
    ScrollTrigger.refresh();
  });
  let t = ScrollTrigger.create({
      trigger: about.copy,
      start: "top 92%",
      invalidateOnRefresh: true,
      onEnter: showAbout,
    }),
    n = ScrollTrigger.create({
      trigger: about.copy,
      start: "top 85%",
      invalidateOnRefresh: true,
      onEnter: showAbout,
      onLeaveBack: hideAboutBack,
    }),
    r = document.querySelector(".intro__title"),
    i =
      r &&
      ScrollTrigger.create({
        trigger: about.section,
        start: () => `bottom bottom-=${aboutPx(TITLE_RIDE)}`,
        end: "max",
        invalidateOnRefresh: true,
        onUpdate: (e) => gsap.set(r, { y: Math.min(0, e.start - e.scroll()) }),
        onLeaveBack: () => gsap.set(r, { y: 0 }),
      });
  return { root: about.section, arriving: t, leaving: n, riding: i };
}
