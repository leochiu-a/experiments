import { gsap } from "gsap";
import { STUB_NOTE } from "./content.js";
import { LOGO_MODULES, logoLens } from "./logo.js";

const STUB_BELOW = 1200;
const TOUCH = "(hover: none) and (pointer: coarse)";
const STUB_WIDTH_GAIN = 1.6;
const STUB_HEIGHT_GAIN = 1.4;
const STUB_STOPS = [
  { x: 0.02, y: 0.02 },
  { x: 0.98, y: 0.02 },
  { x: 0.98, y: 0.98 },
  { x: 0.02, y: 0.98 },
];
const STUB_HOP = 0.7;
export const isStub = () =>
  window.matchMedia(TOUCH).matches ||
  (document.documentElement.clientWidth || window.innerWidth) < STUB_BELOW;
let stub = null;
let stubRunning = false;
let stubLoop = null;
const stubLens = { ...STUB_STOPS[0] };
function buildStub() {
  let e = document.createElement("div");
  e.className = "stub";
  let t = document.createElement("div");
  t.className = "stub__word";
  let n = LOGO_MODULES.map(() => {
      let e = document.createElement("i");
      return (t.appendChild(e), e);
    }),
    r = document.createElement("p");
  r.className = "stub__note";
  STUB_NOTE.forEach((e) => {
    if (typeof e == "string") {
      r.appendChild(document.createTextNode(e));
      return;
    }
    if (e.turn) {
      r.appendChild(document.createElement("br"));
      return;
    }
    let t = document.createElement("a");
    t.href = e.href;
    t.target = "_blank";
    t.rel = "noreferrer";
    t.textContent = e.word;
    r.appendChild(t);
  });
  e.append(t, r);
  document.body.appendChild(e);
  stub = { root: e, word: t, els: n };
}
function drawStub() {
  let e = stub.root.getBoundingClientRect();
  logoLens(
    { x: 0, y: 0, w: Math.round(e.width), h: Math.round(e.height) },
    stubLens,
    STUB_WIDTH_GAIN,
    STUB_HEIGHT_GAIN,
    false,
  ).forEach(({ index: e, x: t, y: n, w: r, h: i }) => {
    let a = stub.els[e];
    a.style.left = `${t}px`;
    a.style.top = `${n}px`;
    a.style.width = `${r}px`;
    a.style.height = `${i}px`;
  });
}
function loopStub() {
  let e = gsap.timeline({ repeat: -1 });
  return (
    [...STUB_STOPS.slice(1), STUB_STOPS[0]].forEach((t) => {
      e.to(stubLens, { x: t.x, y: t.y, duration: STUB_HOP, ease: "none" });
    }),
    e
  );
}
function runStub(e) {
  e !== stubRunning &&
    ((stubRunning = e),
    (stubLoop ||= loopStub()),
    e ? (gsap.ticker.add(drawStub), stubLoop.play()) : (gsap.ticker.remove(drawStub), stubLoop.pause()));
}
function showStub() {
  stub || buildStub();
  document.documentElement.classList.add("is-stub", "is-up");
  stub.root.hidden = false;
  runStub(true);
  drawStub();
}
function hideStub() {
  stub && (document.documentElement.classList.remove("is-stub"), (stub.root.hidden = true), runStub(false));
}
export function watchStub(e, t) {
  let n = false,
    r = () => {
      let r = isStub();
      r !== n && ((n = r), r ? (showStub(), e?.()) : (hideStub(), t?.()));
    };
  window.addEventListener("resize", r, { passive: true });
  r();
}
export function initStub() {
  showStub();
  window.addEventListener("resize", drawStub, { passive: true });
  window.visualViewport?.addEventListener("resize", drawStub, { passive: true });
}
