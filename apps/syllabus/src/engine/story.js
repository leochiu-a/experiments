import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { CAPTIONS, STEPS } from "./content.js";
import { onResize, viewport } from "./viewport.js";

const COLUMN_FLOOR = 20;
const COLUMN_WIDTH = 320;
const GUTTER = 10;
const STEPS_TOP = 20;
const CAPTION_BOTTOM = 10;
const FRAME_LEFT = 90;
const CAPTION_SIZE = 90;
const SMALL_SIZE = 12;
const QUIET = 0.3;
const PHASE_ONE = 1.6;
const PHASE_TWO_FULL = 1.6;
const PHASE_THREE = 1.15;
const STORY_RUN = 4.35;
const PHASES = {
  one: [0, PHASE_ONE / STORY_RUN],
  two: [PHASE_ONE / STORY_RUN, 3.2 / STORY_RUN],
  three: [3.2 / STORY_RUN, 1],
};
const OPENING = { window: [0, 0.12], stagger: 0, grow: [0.06, 1], growStagger: 0.07 };
const FILL_WINDOW = [0.16, 0.61];
const FILL_STAGGER = 0.05;
const STEPS_IN = [0.43, 0.7];
const CAPTION_ONE_IN = [0.49, 0.85];
const CAPTION_STAGGER = 0.05;
const BAND_IN = [0, 0.26];
const BAND_OUT = [0.62, 0.88];
const BAND_STAGGER = 0.06;
const CAPTION_OUT = [0.06, 0.26];
const CAPTION_IN = [0.24, 0.54];
const NUMBERS_OUT = [0.06, 0.26];
const NUMBERS_IN = [0.24, 0.54];
const MARGIN = 20;
const OPEN_EASE_X = "power1.inOut";
const OPEN_EASE_Y = "power2.inOut";
const FILL_EASE = "power2.inOut";
const IN_EASE = "power3.out";
const OUT_EASE = "power2.in";
const BAND_EASE = "power2.inOut";
const TINT = [0.2, 0.55];
const DOT = 7;
const DOT_NUDGE = 0.5;
const STEP_SHIFT = 10;
const STEP_AT = 0.3;
const STEP_DURATION = 0.7;
const STEP_EASE = "power2.inOut";
let story = null;
const storyPx = (e) => Math.round(e * viewport.scale);
let storyColors = null;
function readStoryColors() {
  if (!storyColors) {
    let e = getComputedStyle(document.documentElement);
    storyColors = {
      ink: e.getPropertyValue("--color-ink").trim() || "#000000",
      ground: e.getPropertyValue("--color-ground").trim() || "#dedfd9",
    };
  }
  return storyColors;
}
const span = (e, t) => gsap.utils.clamp(0, 1, (t - e[0]) / (e[1] - e[0]));
function buildStory(e) {
  let t = document.createElement("section");
  t.className = "story";
  let n = document.createElement("div");
  n.className = "story__stage";
  let r = Array.from({ length: 4 }, () => {
      let e = document.createElement("i");
      e.className = "story__col";
      let t = document.createElement("i");
      return ((t.className = "story__fill"), e.appendChild(t), n.appendChild(e), { col: e, fill: t });
    }),
    i = (e) => {
      let t = document.createElement("i");
      return ((t.className = `story__band story__band--${e}`), n.appendChild(t), t);
    },
    a = Array.from({ length: 3 }, () => i("gutter")),
    o = Array.from({ length: 2 }, () => i("margin")),
    s = (e) => {
      let t = document.createElement("span");
      t.className = "story__num";
      let r = document.createElement("i");
      return ((r.textContent = e), t.appendChild(r), n.appendChild(t), { mask: t, inner: r });
    },
    c = [0, 1, 2, 3].map((e) => s(String(e + 1).padStart(2, "0"))),
    l = [0, 1, 2].map(() => s(String(GUTTER))),
    u = [0, 1].map(() => {
      let e = s(String(MARGIN));
      return (e.mask.classList.add("story__num--edge"), e);
    }),
    d = document.createElement("div");
  d.className = "story__steps";
  let f = document.createElement("i");
  f.className = "story__dot";
  d.appendChild(f);
  let p = STEPS.map((e) => {
    let t = document.createElement("span");
    t.className = "story__step";
    let n = document.createElement("i");
    return ((n.textContent = e), t.appendChild(n), d.appendChild(t), { line: t, inner: n });
  });
  n.appendChild(d);
  let m = (e, t) => {
      let r = document.createElement("h2");
      r.className = `story__caption story__caption--${t}`;
      let i = [...e].map((e) => {
        let t = document.createElement("span");
        t.className = "story__mask";
        let n = document.createElement("i");
        return ((n.textContent = e === " " ? "\xA0" : e), t.appendChild(n), r.appendChild(t), n);
      });
      return (n.appendChild(r), { el: r, letters: i });
    },
    h = CAPTIONS.map(([e, t]) => {
      let n = m(e, "left"),
        r = m(t, "right");
      return { left: n, right: r, letters: [...n.letters, ...r.letters] };
    });
  t.appendChild(n);
  e.appendChild(t);
  story = {
    section: t,
    stage: n,
    columns: r,
    gutters: a,
    margins: o,
    numbers: c,
    gutterNumbers: l,
    marginNumbers: u,
    steps: d,
    dot: f,
    stepLines: p,
    captions: h,
  };
}
function columnEdges() {
  let e = (e) => Math.round(e * viewport.scale),
    t = [0, 1, 2, 3].map((t) => e(110 + t * 330)),
    n = [0, 1, 2, 3].map((t) => e(110 + t * 330 + COLUMN_WIDTH)),
    r = 1310;
  return {
    left: t,
    right: n,
    frameLeft: e(FRAME_LEFT),
    frameRight: e(1440),
    together: [0, 1, 2, 3].map((t) => e(110 + (t * r) / 4)),
    togetherEnd: [0, 1, 2, 3].map((t) => e(110 + ((t + 1) * r) / 4)),
  };
}
function layoutStory() {
  let e = columnEdges(),
    t = viewport.height;
  story.section.style.height = `${Math.round(t * 5.35)}px`;
  story.stage.style.height = `${t}px`;
  let n = storyPx(SMALL_SIZE) * 1.2,
    r = Math.ceil(n);
  story.lineBox = r;
  story.pitch = n;
  [...story.numbers, ...story.gutterNumbers, ...story.marginNumbers].forEach(({ mask: e }) => {
    e.style.top = `${Math.round(t / 2)}px`;
    e.style.height = `${r}px`;
  });
  Object.assign(story.steps.style, { left: `${e.left[2]}px`, top: `${storyPx(STEPS_TOP)}px` });
  Object.assign(story.dot.style, { width: `${storyPx(DOT)}px`, height: `${storyPx(DOT)}px` });
  story.stage.style.setProperty("--caption-size", `${storyPx(CAPTION_SIZE)}px`);
  story.stage.style.setProperty("--small-size", `${storyPx(SMALL_SIZE)}px`);
  story.stage.style.setProperty("--edge", `${storyPx(18)}px`);
  story.stage.style.setProperty("--logo-edge", `${storyPx(FRAME_LEFT) + storyPx(18)}px`);
  let i = Math.ceil(storyPx(CAPTION_SIZE) * 1.2);
  story.stage.querySelectorAll(".story__mask").forEach((e) => {
    e.style.height = `${i}px`;
  });
  let a = story.stage.querySelector(".story__mask i");
  if (a) {
    let e = (layoutStory.canvas ??= document.createElement("canvas").getContext("2d"));
    e.font = getComputedStyle(a).font;
    let t = e.measureText("GRIDCOLUMN"),
      n =
        (i - (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent)) / 2 +
        t.fontBoundingBoxAscent +
        t.actualBoundingBoxDescent,
      o = Math.round(storyPx(CAPTION_BOTTOM) - (i - n));
    story.captions.forEach(({ left: e, right: t }) => {
      e.el.style.bottom = `${o}px`;
      t.el.style.bottom = `${o}px`;
    });
    let s = (layoutStory.canvasSmall ??= document.createElement("canvas").getContext("2d"));
    s.font = getComputedStyle(story.stepLines[0].inner).font;
    let c = s.measureText(STEPS[0]),
      l =
        (r - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 +
        c.fontBoundingBoxAscent -
        c.actualBoundingBoxAscent;
    story.steps.style.top = `${Math.round(storyPx(CAPTION_BOTTOM) - l)}px`;
    let u = (r - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 + c.fontBoundingBoxAscent,
      d = s.measureText("H").actualBoundingBoxAscent;
    story.dot.style.top = `${u - d / 2 - storyPx(DOT) / 2 + DOT_NUDGE}px`;
  }
}
function drawColumns(e, t, n) {
  let r = columnEdges(),
    i = storyPx(COLUMN_FLOOR),
    a = Math.max(0, story.stage.getBoundingClientRect().top),
    o = viewport.height - a;
  r.left.forEach((a, s) => {
    let c = Math.round(i + (o - i) * t[s]),
      l = e[s],
      u = Math.round(r.together[s] + (r.left[s] - r.together[s]) * l),
      d = Math.round(r.togetherEnd[s] + (r.right[s] - r.togetherEnd[s]) * l),
      { col: f, fill: p } = story.columns[s];
    p.style.background = n;
    f.style.left = `${u}px`;
    f.style.width = `${d - u}px`;
    f.style.top = "0px";
    f.style.height = `${c}px`;
  });
}
function holdStory(e) {
  let t = e.scroll(),
    n = t >= e.start && t < e.end,
    r = t >= e.end;
  story.stage.classList.toggle("is-held", n);
  story.stage.classList.toggle("is-done", r);
}
function openStory(e) {
  let t = OPENING.window[1] - OPENING.window[0] - 3 * OPENING.stagger,
    n = story.columns.map((n, r) => {
      let i = OPENING.window[0] + r * OPENING.stagger;
      return gsap.parseEase(OPEN_EASE_X)(gsap.utils.clamp(0, 1, (e - i) / t));
    }),
    r = OPENING.growStagger ?? 0,
    i = story.columns.map((t, n) =>
      gsap.parseEase(OPEN_EASE_Y)(span([OPENING.grow[0] + n * r, OPENING.grow[1]], e)),
    ),
    { ink: a, ground: o } = readStoryColors();
  drawColumns(n, i, gsap.utils.interpolate(a, o, gsap.parseEase("power1.inOut")(span(TINT, e))));
}
const step = { at: 0 };
let stepIndex = 0;
function drawSteps() {
  let e = step.at;
  story.stepLines.forEach(({ line: t, inner: n }, r) => {
    let i = gsap.utils.clamp(0, 1, 1 - Math.abs(r - e));
    t.style.opacity = `${QUIET + 0.7 * i}`;
    gsap.set(n, { x: storyPx(STEP_SHIFT) * i });
  });
  gsap.set(story.dot, { y: e * story.pitch });
}
function goToStep(e) {
  stepIndex !== e &&
    ((stepIndex = e),
    gsap.to(step, {
      at: e,
      duration: STEP_DURATION,
      ease: STEP_EASE,
      overwrite: true,
      onUpdate: drawSteps,
      onComplete: drawSteps,
    }));
}
function drawCaption(e, t, n) {
  let r = (e, t) => gsap.utils.clamp(0, 1, (e - t) / (1 - t));
  e.forEach((i, a) => {
    let o = (a * CAPTION_STAGGER) / (e.length * CAPTION_STAGGER + 1),
      s = gsap.parseEase(IN_EASE)(r(t, o)),
      c = gsap.parseEase(OUT_EASE)(r(n, o));
    gsap.set(i, { yPercent: (1 - s) * 100 - c * 100 });
  });
}
function tellStory(e) {
  let t = columnEdges(),
    n = viewport.height,
    r = span(PHASES.one, e),
    i = span(PHASES.two, e),
    a = span(PHASES.three, e) * (PHASE_THREE / PHASE_TWO_FULL);
  drawColumns([1, 1, 1, 1], [1, 1, 1, 1], readStoryColors().ground);
  let o = story.columns.map(({ fill: e }, t) => {
    let n = gsap.utils.clamp(
        0,
        1,
        (r - (FILL_WINDOW[0] + t * FILL_STAGGER)) / (FILL_WINDOW[1] - FILL_WINDOW[0] - 3 * FILL_STAGGER),
      ),
      i = gsap.parseEase(FILL_EASE)(n);
    return ((e.style.clipPath = `inset(0 0 0 ${i * 100}%)`), i);
  });
  story.steps.style.opacity = `${gsap.parseEase(IN_EASE)(span(STEPS_IN, r))}`;
  let s = (e, t, r, i = true) => {
    e.forEach((e, a) => {
      let o = a * BAND_STAGGER,
        s = gsap.parseEase(BAND_EASE)(span([BAND_IN[0] + o, BAND_IN[1]], t)),
        c = i ? gsap.parseEase(BAND_EASE)(span([BAND_OUT[0] + o, BAND_OUT[1]], t)) : 0,
        l = Math.round(n * c),
        u = Math.round(n * s),
        [d, f] = r(a);
      e.style.left = `${d}px`;
      e.style.width = `${f - d}px`;
      e.style.top = `${l}px`;
      e.style.height = `${Math.max(0, u - l)}px`;
    });
  };
  s(story.gutters, i, (e) => [t.right[e], t.left[e + 1]]);
  s(story.margins, a, (e) => (e === 0 ? [t.frameLeft, t.left[0]] : [t.right[3], t.frameRight]), false);
  let c = span(NUMBERS_OUT, i);
  story.numbers.forEach(({ mask: e, inner: n }, r) => {
    e.style.left = `${Math.round((t.left[r] + t.right[r]) / 2)}px`;
    e.style.opacity = `${QUIET * o[r]}`;
    gsap.set(n, { yPercent: -gsap.parseEase(OUT_EASE)(c) * 100 });
  });
  let l = gsap.parseEase(IN_EASE)(span(NUMBERS_IN, i)),
    u = gsap.parseEase(OUT_EASE)(span(NUMBERS_OUT, a));
  story.gutterNumbers.forEach(({ mask: e, inner: n }, r) => {
    e.style.left = `${Math.round((t.right[r] + t.left[r + 1]) / 2)}px`;
    e.style.opacity = `${QUIET}`;
    gsap.set(n, { yPercent: (1 - l) * 100 - u * 100 });
  });
  let d = gsap.parseEase(IN_EASE)(span(NUMBERS_IN, a));
  story.marginNumbers.forEach(({ mask: e, inner: n }, r) => {
    r === 0
      ? ((e.style.left = "auto"), (e.style.right = `${viewport.width - (t.left[0] + 1)}px`))
      : (e.style.left = `${t.right[3] - 1}px`);
    e.style.opacity = `${QUIET}`;
    gsap.set(n, { yPercent: (1 - d) * 100 });
  });
  goToStep(a >= STEP_AT ? 2 : +(i >= STEP_AT));
  drawCaption(story.captions[0].letters, span(CAPTION_ONE_IN, r), span(CAPTION_OUT, i));
  drawCaption(story.captions[1].letters, span(CAPTION_IN, i), span(CAPTION_OUT, a));
  drawCaption(story.captions[2].letters, span(CAPTION_IN, a), 0);
}
export function initStory(e) {
  buildStory(e);
  layoutStory();
  tellStory(0);
  openStory(0);
  drawSteps();
  onResize(() => {
    layoutStory();
    ScrollTrigger.refresh();
  });
  let t = ScrollTrigger.create({
      trigger: story.section,
      start: () => "top 80%",
      end: "top top",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (e) => openStory(e.progress),
    }),
    n = ScrollTrigger.create({
      trigger: story.section,
      start: "top top",
      end: () => `+=${Math.round(viewport.height * STORY_RUN)}`,
      scrub: 0.6,
      invalidateOnRefresh: true,
      onToggle: holdStory,
      onRefresh: holdStory,
      onUpdate: (e) => {
        holdStory(e);
        tellStory(e.progress);
      },
    });
  return (ScrollTrigger.addEventListener("scrollEnd", () => holdStory(n)), { opening: t, telling: n });
}
