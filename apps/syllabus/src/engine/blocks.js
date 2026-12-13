import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { picture } from "./content.js";
import { CARDS } from "./intro.js";
import { onResize, viewport } from "./viewport.js";

const BAR_HEIGHT = 20;
const TEXT_TOP = 28;
const ONE_FIRST = 293;
const ONE_LAST = 2430;
const COLUMN = { 1: 110, 2: 440, 3: 770, 4: 1100 };
const RIGHT = { 1: 430, 2: 760, 3: 1090, 4: 1420 };
const ONE_ENTRIES = [
  {
    bar: [COLUMN[3], 293, 650],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[4], 403, 320, 192],
    src: picture("00"),
    crop: [331, 221, 10, 28],
    trailer: true,
  },
  {
    bar: [COLUMN[1], 605, 1310],
    title: COLUMN[3],
    timeRight: RIGHT[4],
    image: [COLUMN[3], 715, 650, 432],
    src: picture("01"),
    crop: [678, 847, 2, 216],
  },
  {
    bar: [COLUMN[1], 1157, 650],
    title: COLUMN[2],
    timeRight: RIGHT[2],
    image: [COLUMN[2], 1267, 320, 601],
    src: picture("02"),
    crop: [397, 707, 46, 94],
  },
  {
    bar: [COLUMN[3], 1157, 650],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[3], 1267, 650, 117],
    src: picture("03"),
    crop: [674, 337, 15, 170],
  },
  {
    bar: [COLUMN[3], 1394, 650],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[4], 1504, 320, 364],
    src: picture("04"),
    crop: [324, 405, 3, 3],
  },
  {
    bar: [COLUMN[1], 1878, 1310],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[4], 1988, 320, 432],
    src: picture("05"),
    crop: [335, 419, 7, -13],
  },
].map((e, t) => ({ ...e, n: String(t).padStart(2, "0") }));
export const GRID = { COLUMN: COLUMN, RIGHT: RIGHT, BAR_HEIGHT: BAR_HEIGHT, TEXT_TOP: TEXT_TOP };
const ONE_CARDS = CARDS.slice(0, 6);
const TWO_CARDS = CARDS.slice(6, 12);
const THREE_CARDS = CARDS.slice(12, 18);
const PIC_TWO_1 = picture("06");
const PIC_TWO_2 = picture("07");
const PIC_TWO_3 = picture("08");
const PIC_TWO_4 = picture("09");
const PIC_TWO_5 = picture("10");
const PIC_TWO_6 = picture("11");
const TWO_FIRST = 0;
const TWO_LAST = 2377;
const TWO_ENTRIES = [
  {
    bar: [COLUMN[1], 0, 1310],
    title: COLUMN[3],
    timeRight: RIGHT[4],
    image: [COLUMN[3], 110, 650, 432],
    src: PIC_TWO_1,
    crop: [654, 818, 2, 252],
  },
  {
    bar: [COLUMN[1], 552, 650],
    title: COLUMN[2],
    timeRight: RIGHT[2],
    image: [COLUMN[1], 662, 650, 364],
    src: PIC_TWO_2,
    crop: [654, 818, 2, 227],
  },
  {
    bar: [COLUMN[3], 552, 650],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[4], 662, 320, 364],
    src: PIC_TWO_3,
    crop: [335, 418, 10, 2],
  },
  {
    bar: [COLUMN[1], 1036, 1310],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[4], 1146, 320, 432],
    src: PIC_TWO_4,
    crop: [437, 546, 45, 57],
  },
  {
    bar: [COLUMN[1], 1588, 1310],
    title: COLUMN[3],
    timeRight: RIGHT[4],
    image: [COLUMN[3], 1698, 650, 432],
    src: PIC_TWO_5,
    crop: [656, 722, 3, 236],
  },
  {
    bar: [COLUMN[3], 2140, 650],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[3], 2250, 650, 117],
    src: PIC_TWO_6,
    crop: [900, 1125, 125, 235],
  },
].map((e, t) => ({ ...e, n: String(t + 6).padStart(2, "0") }));
const PIC_THREE_1 = picture("12");
const PIC_THREE_2 = picture("15");
const PIC_THREE_3 = picture("13");
const PIC_THREE_4 = picture("17");
const PIC_THREE_5 = picture("14");
const PIC_THREE_6 = picture("16");
const THREE_FIRST = 30;
const THREE_LAST = 2072;
const THREE_ENTRIES = [
  {
    bar: [COLUMN[1], 0, 1310],
    title: COLUMN[3],
    timeRight: RIGHT[4],
    image: [COLUMN[3], 110, 650, 432],
    src: PIC_THREE_1,
    crop: [658, 526, 4, 47],
  },
  {
    bar: [COLUMN[1], 552, 650],
    title: COLUMN[2],
    timeRight: RIGHT[2],
    image: [COLUMN[1], 662, 650, 364],
    src: PIC_THREE_3,
    crop: [660, 825, 5, 100],
  },
  {
    bar: [COLUMN[3], 552, 650],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[4], 662, 320, 364],
    src: PIC_THREE_5,
    crop: [328, 410, 4, 23],
  },
  {
    bar: [COLUMN[1], 1036, 1310],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[4], 1146, 320, 432],
    src: PIC_THREE_2,
    crop: [342, 454, 2, 11],
  },
  {
    bar: [COLUMN[1], 1588, 650],
    title: COLUMN[2],
    timeRight: RIGHT[2],
    image: [COLUMN[2], 1698, 320, 364],
    src: PIC_THREE_6,
    crop: [324, 394, 2, 0],
  },
  {
    bar: [COLUMN[3], 1588, 650],
    title: COLUMN[4],
    timeRight: RIGHT[4],
    image: [COLUMN[3], 1698, 650, 364],
    src: PIC_THREE_4,
    crop: [668, 629, 9, 235],
  },
].map((e, t) => ({ ...e, n: String(t + 12).padStart(2, "0") }));
const PARALLAX = 0.14;
const PARALLAX_SHARE = 0.5;
const PARALLAX_SCRUB = 0.6;
const OPEN_FROM = 22;
const OPEN_DURATION = 2.2;
const OPEN_EASE = "expo.out";
const OPEN_START = "top 97%";
const BLOCKS = {
  one: { entries: ONE_ENTRIES, cards: ONE_CARDS, firstBar: ONE_FIRST, lastBar: ONE_LAST },
  two: { entries: TWO_ENTRIES, cards: TWO_CARDS, firstBar: TWO_FIRST, lastBar: TWO_LAST, closes: false },
  three: {
    entries: THREE_ENTRIES,
    cards: THREE_CARDS,
    firstBar: THREE_FIRST,
    lastBar: THREE_LAST,
    opens: false,
    closes: true,
  },
};
const blockPx = (e) => Math.round(e * viewport.scale);
function buildBlock(e, t) {
  let n = document.createElement("section");
  n.className = "grid-block";
  let r = t.entries.map((e, r) => {
      let i = document.createElement("div");
      i.className = "grid-entry";
      let a = null;
      (r !== 0 || t.opens !== false) &&
        ((a = document.createElement("i")), (a.className = "grid-entry__bar"));
      let o = document.createElement("span");
      o.className = "grid-entry__n";
      o.textContent = e.n;
      let s = document.createElement("div");
      s.className = "grid-entry__title";
      t.cards[r].title.forEach((e) => {
        let t = document.createElement("span");
        t.textContent = e;
        s.appendChild(t);
      });
      let c = document.createElement("span");
      c.className = "grid-entry__time";
      c.textContent = t.cards[r].time;
      let l = document.createElement("div");
      l.className = "grid-entry__frame";
      e.src && (l.dataset.media = "");
      e.trailer && (l.dataset.trailer = "");
      let u = document.createElement("img");
      return (
        (u.className = "grid-entry__picture"),
        (u.alt = ""),
        e.src && ((u.src = e.src), (u.loading = r > 1 ? "lazy" : "eager"), l.appendChild(u)),
        i.append(...[a, o, s, c, l].filter(Boolean)),
        n.appendChild(i),
        { row: i, bar: a, n: o, title: s, time: c, frame: l, picture: u, entry: e }
      );
    }),
    i = null;
  return (
    t.closes && ((i = document.createElement("i")), (i.className = "grid-entry__bar"), n.appendChild(i)),
    e.appendChild(n),
    { root: n, items: r, closing: i }
  );
}
function layoutBlock({ root: e, items: t, closing: n, firstBar: r, lastBar: i }) {
  e.style.height = `${blockPx(i - r)}px`;
  n &&
    Object.assign(n.style, {
      left: `${blockPx(COLUMN[1])}px`,
      top: `${blockPx(i - r)}px`,
      width: `${blockPx(RIGHT[4]) - blockPx(COLUMN[1])}px`,
      height: `${blockPx(BAR_HEIGHT)}px`,
    });
  t.forEach(({ bar: e, n: t, title: n, time: i, frame: a, picture: o, entry: s }) => {
    let [c, l, u] = s.bar,
      [d, f, p, m] = s.image,
      h = (e) => blockPx(e - r);
    e &&
      Object.assign(e.style, {
        left: `${blockPx(c)}px`,
        top: `${h(l)}px`,
        width: `${blockPx(c + u) - blockPx(c)}px`,
        height: `${blockPx(BAR_HEIGHT)}px`,
      });
    Object.assign(t.style, { left: `${blockPx(c)}px`, top: `${h(l + TEXT_TOP)}px` });
    Object.assign(n.style, { left: `${blockPx(s.title)}px`, top: `${h(l + TEXT_TOP)}px` });
    Object.assign(i.style, {
      left: "auto",
      right: `${viewport.width - blockPx(s.timeRight)}px`,
      top: `${h(l + TEXT_TOP)}px`,
    });
    let g = blockPx(f + m) - blockPx(f);
    Object.assign(a.style, {
      left: `${blockPx(d)}px`,
      top: `${h(f)}px`,
      width: `${blockPx(d + p) - blockPx(d)}px`,
      height: `${g}px`,
    });
    let _ = Math.round(g * PARALLAX * PARALLAX_SHARE),
      v,
      y;
    if (s.crop) {
      let [e, t, n, r] = s.crop,
        i = m + 20;
      if (t < i) {
        let a = i / t,
          o = (n + p / 2) / e;
        e *= a;
        t *= a;
        n = o * e - p / 2;
        r = (t - m) / 2;
      }
      let a = blockPx(d - n) - blockPx(d),
        c = blockPx(d - n + e) - blockPx(d - n),
        l = blockPx(f - r) - blockPx(f),
        u = blockPx(f - r + t) - blockPx(f - r);
      (u < g || l > 0) && ((l = 0), (u = Math.max(u, g)));
      l + u < g && (u = g - l);
      Object.assign(o.style, { left: `${a}px`, width: `${c}px`, top: `${l}px`, height: `${u}px` });
      v = Math.min(_, -l);
      y = Math.min(_, l + u - g);
    } else {
      let e = Math.round(g * PARALLAX);
      Object.assign(o.style, { left: "0px", width: "100%", height: `${g + e * 2}px`, top: `${-e}px` });
      v = _;
      y = _;
    }
    o.dataset.up = v;
    o.dataset.down = y;
  });
}
function initBlock(e, t) {
  let { root: n, items: r, closing: i } = buildBlock(e, t),
    a = { ...t, root: n, items: r, closing: i };
  return (
    layoutBlock(a),
    onResize(() => {
      layoutBlock(a);
      ScrollTrigger.refresh();
    }),
    r.forEach(({ frame: e, picture: t }) => {
      let n = { at: OPEN_FROM },
        r = () => {
          e.style.clipPath = `inset(${n.at}% ${n.at}% ${n.at}% ${n.at}%)`;
          e.dataset.open = n.at;
        };
      r();
      gsap.to(n, {
        at: 0,
        duration: OPEN_DURATION,
        ease: OPEN_EASE,
        onUpdate: r,
        scrollTrigger: { trigger: e, start: OPEN_START, once: true },
      });
      let i = Number(t.dataset.up),
        a = Number(t.dataset.down);
      i + a < 1 ||
        gsap.fromTo(
          t,
          { y: i },
          {
            y: -a,
            ease: "none",
            scrollTrigger: { trigger: e, start: "top bottom", end: "bottom top", scrub: PARALLAX_SCRUB },
          },
        );
    }),
    { root: n, items: r }
  );
}
export function initBlockOne(e) {
  return initBlock(e, BLOCKS.one);
}
export function initBlockTwo(e) {
  return initBlock(e, BLOCKS.two);
}
export function initBlockThree(e) {
  return initBlock(e, BLOCKS.three);
}
