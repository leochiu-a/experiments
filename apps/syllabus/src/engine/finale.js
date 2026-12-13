import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { finaleNudge } from "./about.js";
import { keepAwakeWhile } from "./frames.js";
import { redrawHeader } from "./header.js";
import { logoLens } from "./logo.js";
import { logoParts } from "./preloader.js";
import { onResize, viewport } from "./viewport.js";

const FINALE_GAP = 10;
const FINALE_BAND = 90;
const FINALE_WIDTH_GAIN = 1.6;
const FINALE_HEIGHT_GAIN = 1.4;
const finalePx = (e) => Math.round(e * viewport.scale);
let finaleLogo = null;
let finale = null;
let finaleProgress = 0;
let groundY = null;
const pointer = { x: 0.5, y: 0.5 };
const follow = { x: 0.5, y: 0.5 };
let following = false;
const placeBox = (e, t) => {
  e.style.left = `${t.x}px`;
  e.style.top = `${t.y}px`;
  e.style.width = `${t.w}px`;
  e.style.height = `${t.h}px`;
};
function drawFinale() {
  let e = finalePx(FINALE_BAND),
    t = Math.round(e + (viewport.width - e) * finaleProgress),
    n = viewport.height;
  finaleProgress > 0 && groundY === null && (groundY = gsap.getProperty(finaleLogo.ground, "y"));
  finaleProgress > 0
    ? gsap.set(finaleLogo.ground, { y: 0 })
    : groundY !== null && (gsap.set(finaleLogo.ground, { y: groundY }), (groundY = null));
  finaleLogo.ground.style.width = `${t}px`;
  finaleLogo.ground.style.height = `${n}px`;
  logoLens(
    { x: 0, y: 0, w: t, h: n },
    follow,
    FINALE_WIDTH_GAIN * finaleProgress,
    FINALE_HEIGHT_GAIN * finaleProgress,
  ).forEach((e) => placeBox(finaleLogo.modules[e.index].el, e));
}
const settled = () => Math.abs(pointer.x - follow.x) < 5e-4 && Math.abs(pointer.y - follow.y) < 5e-4;
function followPointer() {
  if (settled()) return;
  let e = 1 - 0.88 ** gsap.ticker.deltaRatio();
  follow.x += (pointer.x - follow.x) * e;
  follow.y += (pointer.y - follow.y) * e;
  drawFinale();
}
function setFollowing(e) {
  e !== following &&
    ((following = e), e ? gsap.ticker.add(followPointer) : gsap.ticker.remove(followPointer));
}
export const finaleActive = () => finaleProgress > 0;
function setFinale(e) {
  let t = finaleProgress;
  if (((finaleProgress = e), setFollowing(e > 0), e === 0)) {
    t > 0 && (drawFinale(), redrawHeader());
    return;
  }
  drawFinale();
}
export function initFinale(e) {
  keepAwakeWhile(() => following && !settled());
  if (((finaleLogo = logoParts()), !finaleLogo?.ground)) return null;
  finale = document.createElement("section");
  finale.className = "finale";
  e.appendChild(finale);
  let t = () => {
    finale.style.marginTop = `${finalePx(FINALE_GAP - finaleNudge())}px`;
    finale.style.height = `${viewport.height * 2}px`;
  };
  return (
    t(),
    window.addEventListener(
      "pointermove",
      (e) => {
        pointer.x = e.clientX / viewport.width;
        pointer.y = e.clientY / viewport.height;
      },
      { passive: true },
    ),
    onResize(() => {
      t();
      finaleProgress > 0 && drawFinale();
      ScrollTrigger.refresh();
    }),
    ScrollTrigger.create({
      trigger: finale,
      start: "top top",
      end: () => `+=${viewport.height}`,
      invalidateOnRefresh: true,
      onUpdate: (e) => setFinale(e.progress),
      onLeaveBack: () => setFinale(0),
      onLeave: () => setFinale(1),
      onRefresh: (e) => {
        e.progress > 0 && setFinale(e.progress);
      },
    })
  );
}
