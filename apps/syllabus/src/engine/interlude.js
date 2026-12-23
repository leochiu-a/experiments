import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { BAND_WORDS as SAY, SAYING } from "./content.js";
import { onResize, viewport } from "./viewport.js";

const CENTER = 765;
const BLOCK_LINE = 20;
const WORD = SAYING.word;
const WORD_ARE = SAYING.are;
const WORD_JUST = SAYING.just;
const WORD_TOOLS = SAYING.tools;
const WORD_POWER = SAYING.power;
const RULE_MIN = 1;
const RULE_AFTER = 100;
const JUST_AFTER = 30;
const TOOLS_AFTER = 80;
const BAND_AFTER = 80;
const BAND_WIDTH = 659;
const BAND_RULES = 21;
const BAND_PITCH = 14;
const BAND_TOP = 266;
// Where each word of the band sits: from its left (x) or right, on which rule.
const BAND_WORDS = [
  { x: 0, rule: 1 },
  { x: 297, rule: 10 },
  { right: 0, rule: 19 },
].map((at, i) => ({ ...at, say: SAY[i] }));
const BAND_NUDGE = 2;
const POWER_AFTER = 326;
const WORD_SIZE = 378;
const WORD_TRACKING = -0.06;
const BLOCK = 266;
const PIN_TOP = 10;
const FLOOR = 10;
const PIN_GAP = 40;
const WORD_TAIL = 40;
const CATCH_FROM = 1;
const SCENE_ONE = 1.15;
const INTERLUDE_RUN = 7.95;
const ACTS = {
  one: [0, SCENE_ONE / INTERLUDE_RUN],
  two: [(SCENE_ONE / INTERLUDE_RUN) * 0.65, 2.95 / INTERLUDE_RUN],
};
const SPELL_WINDOW = [0.516, 1];
const SPELL_EARLY = 0.1;
const LETTER_STAGGER = 0.16;
const SPELL_EASE = "none";
const SHRINK = [0, 0.243];
const SHRINK_EASE = "power1.inOut";
const FALL = [0, 0.65];
const FALL_EASE = "sine.inOut";
const THROW_MIN = 0.19;
const THROW_MAX = 0.43;
const THROW_STAGGER = 0.06;
const WALL = 110;
const STAGE_RIGHT = 1470;
const ARE_FLIGHT = 0.42;
const ARE_VX = 640;
const ARE_VY = 1350;
const ARE_SPIN = [85, 92, 88];
const BUMP = 0.07;
const REST_GAP = 30;
const LAND_AT = 900;
const HOP = 140;
const TOOLS_FLIGHT = 0.3;
const TOOLS_STAGGER = 0.04;
const TOOLS_THROWS = [
  { vx: -140, vy: 560, spin: -40, at: 3.2 },
  { vx: -90, vy: 640, spin: 34, at: 2.2 },
  { vx: -40, vy: 700, spin: -28, at: 1.2 },
  { vx: 60, vy: 780, spin: 38, at: 0 },
  { vx: 120, vy: 860, spin: -46, at: 0 },
];
const HOP_CLEAR = 30;
const RISE_FROM = 200;
const RISE_SPAN = 0.06;
const DROP_SPAN = 0.05;
const TILT = 90;
const ROLL = 180;
const GROW_GAP = 0.06;
const SETTLE_SPAN = 0.12;
const PUSH_SHARE = 0.8;
const POWER_REACH = 430;
const POWER_VX = 520;
const POWER_SPIN = 80;
const SPIN_POWER = 1;
const GRAVITY = 1440;
const DRAG = 1.6;
const WORD_THROWS = [
  { vx: -760, vy: 200, spin: -95, at: 2 },
  { vx: -900, vy: -1250, spin: -58, at: 1 },
  { vx: -80, vy: 240, spin: 36, at: 0 },
  { vx: 930, vy: -1200, spin: 72, at: 1 },
  { vx: 810, vy: 160, spin: 120, at: 2 },
];
const interludePx = (e) => Math.round(e * viewport.scale);
const within = (e, t) => gsap.utils.clamp(0, 1, (t - e[0]) / (e[1] - e[0]));
const ease = (e, t) => gsap.parseEase(e)(t);
const lerp = (e, t, n) => e + (t - e) * n;
let interlude = null;
function buildInterlude(e) {
  let t = document.createElement("section");
  t.className = "interlude";
  let n = document.createElement("div");
  n.className = "interlude__stage";
  let r = (e, t) => {
      let n = document.createElement("div");
      return (
        (n.className = t),
        {
          root: n,
          letters: [...e].map((e) => {
            let t = document.createElement("span");
            t.className = "interlude__letter";
            let r = document.createElement("i");
            return ((r.textContent = e), t.appendChild(r), n.appendChild(t), { glyph: e, flight: t, ink: r });
          }),
        }
      );
    },
    i = r(WORD, "interlude__word"),
    a = r(WORD_ARE, "interlude__word interlude__word--are"),
    o = r(WORD_JUST, "interlude__word interlude__word--are"),
    s = r(WORD_TOOLS, "interlude__word interlude__word--are"),
    c = r(WORD_POWER, "interlude__word interlude__word--are"),
    l = document.createElement("i");
  l.className = "interlude__rule";
  let u = document.createElement("div");
  u.className = "interlude__band";
  for (let e = 0; e < BAND_RULES; e++) u.appendChild(document.createElement("i"));
  BAND_WORDS.forEach(({ say: e }) => {
    let t = document.createElement("span");
    t.textContent = e;
    u.appendChild(t);
  });
  let d = i.root,
    f = i.letters,
    p = document.createElement("i");
  p.className = "interlude__block";
  n.append(d, a.root, o.root, s.root, c.root, l, u, p);
  t.appendChild(n);
  e.appendChild(t);
  interlude = {
    section: t,
    stage: n,
    word: d,
    letters: f,
    block: p,
    rule: l,
    are: a.root,
    areLetters: a.letters,
    just: o.root,
    justLetters: o.letters,
    tools: s.root,
    toolsLetters: s.letters,
    power: c.root,
    powerLetters: c.letters,
    band: u,
  };
}
function measureLetters(e, t, n) {
  let r = (measureLetters.ctx ??= document.createElement("canvas").getContext("2d"));
  r.font = getComputedStyle(e[0].ink).font;
  let i = 0,
    a = e.map(({ glyph: e }) => {
      let t = i;
      return ((i += r.measureText(e).width + n), t);
    }),
    o = e.map(({ glyph: e }, t) => a[t] - r.measureText(e).actualBoundingBoxLeft),
    s = r.measureText(e[0].glyph),
    c = r.measureText(e[e.length - 1].glyph),
    l = a[0] - s.actualBoundingBoxLeft,
    u = a[a.length - 1] + c.actualBoundingBoxRight,
    d = r.measureText("H");
  return {
    pens: a,
    inks: o,
    inkLeft: l,
    inkRight: u,
    baseline: (t - (d.fontBoundingBoxAscent + d.fontBoundingBoxDescent)) / 2 + d.fontBoundingBoxAscent,
  };
}
const blockSide = (e) =>
  Math.round((CENTER + e) * viewport.scale) - Math.round((CENTER - e) * viewport.scale);
function layoutInterlude() {
  let e = viewport.height,
    t = WORD_SIZE * viewport.scale,
    n = interludePx(FLOOR);
  interlude.stage.style.height = `${e}px`;
  interlude.stage.style.setProperty("--size", `${t}px`);
  let r = interludePx(306),
    i = interludePx(WORD_TAIL);
  Object.assign(interlude.word.style, { top: `${e - r}px`, height: `${r + i}px` });
  interlude.box = r + i;
  let {
      pens: a,
      inkLeft: o,
      inkRight: s,
      baseline: c,
    } = measureLetters(interlude.letters, t, WORD_TRACKING * t),
    l = Math.round(CENTER * viewport.scale - (o + s) / 2),
    u = Math.round(r - n - c);
  interlude.letters.forEach(({ flight: e }, t) => {
    Object.assign(e.style, { left: `${Math.round(l + a[t])}px`, top: `${u}px` });
  });
  let d = measureLetters(interlude.areLetters, t, WORD_TRACKING * t);
  Object.assign(interlude.are.style, { top: `${e - r}px`, height: `${r}px` });
  interlude.areInk = d.inks.map((e) => (e - d.inkLeft) / viewport.scale);
  interlude.areLetters.forEach(({ flight: e }, t) => {
    Object.assign(e.style, {
      left: `${Math.round(STAGE_RIGHT * viewport.scale - d.inkLeft + d.pens[t])}px`,
      top: `${u}px`,
    });
  });
  let f = (d.inkRight - d.inkLeft) / viewport.scale;
  interlude.ruleAt = f + RULE_AFTER;
  let p = interlude.ruleAt + BLOCK + JUST_AFTER,
    m = (n, i, a) => {
      let o = measureLetters(n, t, WORD_TRACKING * t);
      return (
        Object.assign(i.style, { top: `${e - r}px`, height: `${r}px` }),
        n.forEach(({ flight: e }, t) => {
          Object.assign(e.style, {
            left: `${Math.round((STAGE_RIGHT + a) * viewport.scale - o.inkLeft + o.pens[t])}px`,
            top: `${u}px`,
          });
        }),
        {
          wide: (o.inkRight - o.inkLeft) / viewport.scale,
          inks: o.inks.map((e) => (e - o.inkLeft) / viewport.scale),
        }
      );
    },
    h = p + m(interlude.justLetters, interlude.just, p).wide + TOOLS_AFTER,
    g = h + m(interlude.toolsLetters, interlude.tools, h).wide + BAND_AFTER,
    _ = Math.round((STAGE_RIGHT + g) * viewport.scale);
  Object.assign(interlude.band.style, {
    left: `${_}px`,
    top: `${e - n - interludePx(BAND_TOP)}px`,
    width: `${Math.round((STAGE_RIGHT + g + BAND_WIDTH) * viewport.scale) - _}px`,
    height: `${interludePx(280)}px`,
  });
  interlude.band.querySelectorAll("i").forEach((e, t) => {
    e.style.top = `${interludePx(t * BAND_PITCH)}px`;
  });
  let v = interlude.band.querySelectorAll("span");
  if (v.length) {
    let e = (measureLetters.ctx ??= document.createElement("canvas").getContext("2d")),
      t = getComputedStyle(v[0]);
    e.font = t.font;
    let n = e.measureText("H"),
      r =
        (parseFloat(t.lineHeight) - (n.fontBoundingBoxAscent + n.fontBoundingBoxDescent)) / 2 +
        n.fontBoundingBoxAscent;
    v.forEach((e, t) => {
      let { x: n, right: i, rule: a } = BAND_WORDS[t];
      Object.assign(e.style, {
        left: i === void 0 ? `${interludePx(n)}px` : "auto",
        right: i === void 0 ? "auto" : `${interludePx(i)}px`,
        top: `${Math.round(interludePx(a * BAND_PITCH - BAND_NUDGE) - r)}px`,
      });
    });
  }
  interlude.powerAt = g + BAND_WIDTH + POWER_AFTER;
  interlude.powerInk = m(interlude.powerLetters, interlude.power, interlude.powerAt).inks;
  interlude.landAt = g - REST_GAP - BLOCK;
  interlude.restAt = g + BAND_WIDTH + REST_GAP;
  interlude.bandTop = interludePx(BAND_TOP);
  let y = Math.round((STAGE_RIGHT + interlude.ruleAt) * viewport.scale);
  interlude.ruleFoot = e - n;
  Object.assign(interlude.rule.style, {
    left: `${y}px`,
    width: `${Math.round((STAGE_RIGHT + interlude.ruleAt + BLOCK) * viewport.scale) - y}px`,
  });
  let b = blockSide(BLOCK / 2);
  interlude.side = b;
  interlude.line = interludePx(BLOCK_LINE);
  interlude.floor = e - n;
  interlude.capTop = interlude.floor - b;
  interlude.pin = Math.max(n, Math.min(interludePx(PIN_TOP), interlude.capTop - interludePx(PIN_GAP) - b));
  interlude.waitBottom = interlude.pin + b;
  interlude.section.style.height = `${Math.round(e * 8.95) - interlude.pin}px`;
  interlude.catchFrom = e * CATCH_FROM;
  interlude.contact = FALL[1];
  let x = interlude.floor - interlude.waitBottom;
  for (let e = 0; e <= 400; e++) {
    let t = lerp(FALL[0], FALL[1], e / 400);
    if (interlude.waitBottom + x * ease(FALL_EASE, within(FALL, t)) >= interlude.capTop) {
      interlude.contact = t;
      break;
    }
  }
  interlude.throwSpan = gsap.utils.clamp(THROW_MIN, THROW_MAX, 1 - interlude.contact - 2 * THROW_STAGGER);
  interlude.spellTo = Math.max(0.16, interlude.contact - SPELL_EARLY);
  interlude.blockLanded = CENTER - BLOCK / 2;
  interlude.pickUp = 928;
  interlude.wallRight = 376;
  interlude.areSpan = STAGE_RIGHT - (WALL - interlude.ruleAt);
  interlude.landTwo = (STAGE_RIGHT + interlude.landAt - LAND_AT) / interlude.areSpan;
  let S = interlude.floor + interludePx(HOP),
    C = interludePx(BLOCK);
  interlude.riseTwo = (STAGE_RIGHT + interlude.landAt - RISE_FROM) / interlude.areSpan;
  interlude.stopTwo = (STAGE_RIGHT + interlude.restAt - WALL) / interlude.areSpan;
  let w = 1044,
    T = interlude.powerInk[interlude.powerInk.length - 1] - interlude.powerInk[0];
  interlude.growTwo = Math.max(
    interlude.stopTwo + GROW_GAP,
    (STAGE_RIGHT + interlude.powerAt + interlude.powerInk[0] - WALL - BLOCK) / interlude.areSpan,
  );
  interlude.pushFor = Math.max(0.2, (T - PUSH_SHARE * w) / (interlude.areSpan * PUSH_SHARE));
  interlude.powerHit = interlude.powerInk.map(
    (e) =>
      (STAGE_RIGHT + interlude.powerAt + e - WALL - BLOCK + (w * interlude.growTwo) / interlude.pushFor) /
      (w / interlude.pushFor + interlude.areSpan),
  );
  interlude.dropTwo = (STAGE_RIGHT + interlude.restAt - 400) / interlude.areSpan;
  interlude.touchTwo = interlude.landTwo;
  for (let e = 500; e >= 250; e--) {
    let t = e / 500;
    if (S * Math.sin(t * Math.PI) >= C + interludePx(HOP_CLEAR)) {
      interlude.touchTwo = 1 + t * (interlude.landTwo - 1);
      break;
    }
  }
  interlude.areStruck = interlude.areInk.map(
    (e) => (STAGE_RIGHT - (interlude.wallRight - e)) / interlude.areSpan,
  );
  let E = (1 - SPELL_WINDOW[0]) * (interlude.catchFrom - interlude.pin),
    D = interlude.spellTo * e * SCENE_ONE;
  interlude.spellLead = E / Math.max(1, E + D);
}
function spell(e) {
  let t = LETTER_STAGGER,
    n = 1 - t * (interlude.letters.length - 1);
  interlude.letters.forEach(({ ink: r }, i) => {
    let a = ease(SPELL_EASE, gsap.utils.clamp(0, 1, (e - i * t) / n));
    r.style.transform = `translateY(${(1 - a) * interlude.box}px)`;
  });
  interlude.word.classList.toggle("is-open", e >= 1);
}
function drawBlock(e, t, n, r = 0, i = 0, a = 0, o = 0) {
  let s = Math.round((CENTER - e) * viewport.scale),
    c = Math.round((CENTER + e) * viewport.scale);
  Object.assign(interlude.block.style, {
    left: `${s}px`,
    top: `${Math.round(n)}px`,
    width: `${c - s}px`,
    height: `${Math.round(t)}px`,
  });
  interlude.block.style.transform = `translate(${interludePx(i) + a}px, ${r}px) rotate(${o.toFixed(2)}deg)`;
}
function catchInterlude(e) {
  let t = lerp(interlude.catchFrom, interlude.pin, e),
    n = interlude.stage.classList.contains("is-held") ? 0 : t;
  drawBlock(655, interlude.line, t - n);
  interlude.word.style.transform = `translateY(${-n}px)`;
  spell(interlude.spellLead * within(SPELL_WINDOW, e));
  interlude.letters.forEach(({ flight: e }) => {
    e.style.transform = "translate(0px, 0px) rotate(0deg)";
  });
  slideWords(0, STAGE_RIGHT, 0);
}
function playInterlude(e) {
  let t = within(ACTS.one, e),
    n = Math.max(0, (e - ACTS.two[0]) / (ACTS.two[1] - ACTS.two[0])),
    r = ease(SHRINK_EASE, within(SHRINK, t)),
    i = ease(FALL_EASE, within(FALL, t)),
    a = interlude.stage.classList,
    o = a.contains("is-held") || a.contains("is-done") ? 0 : interlude.pin,
    s = STAGE_RIGHT - interlude.areSpan * n,
    c = Math.sin(gsap.utils.clamp(0, 1, (n - 1) / BUMP) * Math.PI),
    l = gsap.utils.clamp(0, 1, (n - 1) / (interlude.landTwo - 1)),
    u = Math.max(WALL, Math.min(interlude.blockLanded, interlude.blockLanded - (interlude.pickUp - s))),
    d = within([interlude.riseTwo, interlude.riseTwo + RISE_SPAN], n),
    f = within([interlude.dropTwo, interlude.dropTwo + DROP_SPAN], n),
    p =
      n <= 1
        ? u
        : n < interlude.landTwo
          ? lerp(WALL, LAND_AT, l)
          : n < interlude.riseTwo
            ? s + interlude.landAt
            : n < interlude.dropTwo
              ? lerp(RISE_FROM, 400, within([interlude.riseTwo, interlude.dropTwo], n))
              : Math.max(WALL, s + interlude.restAt),
    m = interlude.bandTop * (d - f);
  within([interlude.stopTwo, interlude.stopTwo + GROW_GAP], n);
  let h = within([interlude.growTwo, interlude.growTwo + interlude.pushFor], n),
    g = within(
      [interlude.growTwo + interlude.pushFor, interlude.growTwo + interlude.pushFor + SETTLE_SPAN],
      n,
    ),
    _ = lerp(BLOCK, 1310, h),
    v = lerp(interlude.side, interlude.line, g),
    y = p + _,
    b = (interlude.floor + interludePx(HOP)) * Math.sin(l * Math.PI),
    x = n >= interlude.stopTwo,
    S = x ? v : lerp(interlude.line, interlude.side, r);
  drawBlock(
    x ? _ / 2 : lerp(655, BLOCK / 2, r),
    S,
    interlude.pin - o,
    x ? interlude.floor - interlude.pin - S : (interlude.floor - interlude.waitBottom) * i - b - m,
    x ? p + _ / 2 - CENTER : p - interlude.blockLanded,
    0,
    ROLL * l + TILT * (d + f),
  );
  interlude.powerLetters.forEach(({ flight: e }, t) => {
    let r = s + interlude.powerAt + interlude.powerInk[t],
      i = Math.max(0, (y - r) / POWER_REACH),
      a = i > 0 ? interlude.areSpan * (n - interlude.powerHit[t]) : 0;
    e.style.transform = `translate(${((a + POWER_VX * i) * viewport.scale).toFixed(2)}px, ${(-1150 * i * viewport.scale).toFixed(2)}px) rotate(${(POWER_SPIN * i).toFixed(2)}deg)`;
  });
  interlude.toolsLetters.forEach(({ flight: e }, t) => {
    let r = TOOLS_THROWS[t] ?? TOOLS_THROWS[TOOLS_THROWS.length - 1],
      i = interlude.touchTwo + r.at * TOOLS_STAGGER,
      a = Math.max(0, (n - i) / TOOLS_FLIGHT),
      o = r.vx * (1 - (1 - Math.min(1, a)) ** DRAG),
      s = r.vy * a + GRAVITY * a * a * 0.5;
    e.style.transform = `translate(${(o * viewport.scale).toFixed(2)}px, ${(s * viewport.scale).toFixed(2)}px) rotate(${(r.spin * a).toFixed(2)}deg)`;
  });
  interlude.word.style.transform = `translateY(${-o}px)`;
  spell(interlude.spellLead + (1 - interlude.spellLead) * within([0, interlude.spellTo], t));
  interlude.letters.forEach(({ flight: e }, n) => {
    let r = WORD_THROWS[n] ?? WORD_THROWS[WORD_THROWS.length - 1],
      i = interlude.contact + r.at * THROW_STAGGER,
      a = within([i, i + interlude.throwSpan], t),
      o = r.vx * (1 - (1 - a) ** DRAG),
      s = r.vy * a + GRAVITY * a * a * 0.5,
      c = (o * viewport.scale).toFixed(2),
      l = (s * viewport.scale).toFixed(2);
    e.style.transform = `translate(${c}px, ${l}px) rotate(${(r.spin * a).toFixed(2)}deg)`;
  });
  slideWords(n, s, c);
}
function slideWords(e, t, n = 0) {
  interlude.areLetters.forEach(({ flight: n }, r) => {
    let i = Math.max(0, (e - interlude.areStruck[r]) / ARE_FLIGHT),
      a = i > 0 ? STAGE_RIGHT - interlude.areSpan * interlude.areStruck[r] : t,
      o = ARE_VX * i,
      s = ARE_VY * i,
      c = (a - STAGE_RIGHT + o) * viewport.scale,
      l = -s * viewport.scale;
    n.style.transform = `translate(${c.toFixed(2)}px, ${l.toFixed(2)}px) rotate(${(ARE_SPIN[r] * i ** SPIN_POWER).toFixed(2)}deg)`;
  });
  let r = `translateX(${((t - STAGE_RIGHT) * viewport.scale).toFixed(2)}px)`,
    i = Math.max(1, Math.round((RULE_MIN + 25 * n) * viewport.scale));
  interlude.rule.style.height = `${i}px`;
  interlude.rule.style.top = `${interlude.ruleFoot - i}px`;
  interlude.rule.style.transform = r;
  interlude.just.style.transform = r;
  interlude.tools.style.transform = r;
  interlude.band.style.transform = r;
  interlude.power.style.transform = r;
}
function holdInterlude(e) {
  let t = e.scroll(),
    n = t >= e.start && t < e.end,
    r = t >= e.end;
  interlude.stage.classList.toggle("is-held", n);
  interlude.stage.classList.toggle("is-done", r);
  (n || r) && playInterlude(e.progress);
}
export function initInterlude(e) {
  buildInterlude(e);
  layoutInterlude();
  catchInterlude(0);
  onResize(() => {
    layoutInterlude();
    catchInterlude(0);
    ScrollTrigger.refresh();
  });
  let t = ScrollTrigger.create({
      trigger: interlude.section,
      start: () => "top 100%",
      end: () => `top ${interlude.pin}px`,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (e) => catchInterlude(e.progress),
    }),
    n = ScrollTrigger.create({
      trigger: interlude.section,
      start: () => `top ${interlude.pin}px`,
      end: () => `+=${Math.round(viewport.height * INTERLUDE_RUN)}`,
      scrub: true,
      invalidateOnRefresh: true,
      onToggle: holdInterlude,
      onRefresh: holdInterlude,
      onUpdate: holdInterlude,
    });
  return (
    ScrollTrigger.addEventListener("scrollEnd", () => holdInterlude(n)),
    { root: interlude.section, catching: t, holding: n }
  );
}
