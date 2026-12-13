import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { TITLE } from "./content.js";
import { finaleActive } from "./finale.js";
import { logoModules } from "./logo.js";
import { onResize, viewport } from "./viewport.js";

let preloaderApi = null;
let headerTrigger = null;
export const usePreloader = (e) => {
  preloaderApi = e;
};
const HEADER_BAND = 90;
const HEADER_TOP = 10;
const RUN_FALLBACK = 1024;
const HEADER_SCRUB = 0.6;
const HEADER_RISE = 0.5;
const HEADER_SLIDE = 0.5;
const HEADER_DRAG = 0.09;
const BAND_WIDTH_EASE = "power2.out";
const BAND_HEIGHT_EASE = "power2.in";
let headerLogo = null;
let header = null;
let headerRun = null;
function capOffset() {
  let e = header.title.querySelector(".intro__mask i"),
    t = document.createElement("canvas").getContext("2d");
  t.font = getComputedStyle(e).font;
  let n = t.measureText(TITLE[0].toUpperCase()),
    r = e.closest(".intro__mask").getBoundingClientRect().top;
  return e.getBoundingClientRect().top + n.fontBoundingBoxAscent - n.actualBoundingBoxAscent - r;
}
function runLength() {
  let e = document.querySelectorAll(".intro__entry"),
    t = e[16] ?? e[e.length - 1];
  return t ? t.getBoundingClientRect().top + window.scrollY : RUN_FALLBACK * viewport.scale;
}
function restingBox(e, t = 0) {
  let n = e.getBoundingClientRect(),
    r = Number(gsap.getProperty(e, "x")) || 0,
    i = Number(gsap.getProperty(e, "y")) || 0;
  return { left: n.left - r, right: n.right - r, top: n.top - i - t, width: n.width };
}
function measureHeader() {
  let e = viewport.scale,
    t = Number(gsap.getProperty(header.title, "y")) || 0,
    n = restingBox(header.grids, t),
    r = restingBox(header.s03, t),
    i = restingBox(header.title),
    a = Math.round(HEADER_TOP * e) - capOffset();
  headerRun = {
    band: {
      fromWidth: viewport.width,
      toWidth: Math.round(HEADER_BAND * e),
      fromHeight: Math.round((viewport.width * 121) / 1440),
      toHeight: viewport.height,
    },
    grids: { dx: Math.round(HEADER_BAND * e) + Math.round(18 * e) - n.left, dy: a - i.top },
    s03: { dx: viewport.width - Math.round(18 * e) - r.right, dy: a - i.top },
    run: Math.max(1, Math.round(runLength())),
  };
}
const bandWidthEase = gsap.parseEase(BAND_WIDTH_EASE);
const bandHeightEase = gsap.parseEase(BAND_HEIGHT_EASE);
function drawHeader(e, t) {
  if (!finaleActive()) {
    let { band: t } = headerRun,
      n = t.fromWidth + (t.toWidth - t.fromWidth) * bandWidthEase(e),
      r = t.fromHeight + (t.toHeight - t.fromHeight) * bandHeightEase(e);
    headerLogo.ground.style.width = `${n}px`;
    headerLogo.ground.style.height = `${r}px`;
    logoModules(n, r).forEach((e, t) => {
      let n = headerLogo.modules[t].el;
      n.style.left = `${e.x}px`;
      n.style.top = `${e.y}px`;
      n.style.width = `${e.w}px`;
      n.style.height = `${e.h}px`;
    });
  }
  let n = gsap.utils.clamp(0, 1, e / HEADER_RISE),
    r = gsap.utils.clamp(0, 1, (e - HEADER_SLIDE) / 0.5),
    i = t * HEADER_DRAG * (1 - n);
  gsap.set(header.grids, { x: headerRun.grids.dx * r, y: headerRun.grids.dy * n + i });
  gsap.set(header.s03, { x: headerRun.s03.dx * r, y: headerRun.s03.dy * n + i });
}
export function initHeader() {
  let e = document.querySelector(".intro__title");
  if (!e) return null;
  let [t, n] = e.querySelectorAll(".intro__word");
  return (
    (header = { title: e, grids: t, s03: n }),
    (headerLogo = preloaderApi.logoParts()),
    headerLogo.ground
      ? (gsap.set(headerLogo.ground, { y: 0, width: viewport.width, height: (viewport.width * 121) / 1440 }),
        measureHeader(),
        onResize(() => {
          measureHeader();
          ScrollTrigger.refresh();
        }),
        (headerTrigger = ScrollTrigger.create({
          trigger: document.body,
          start: 0,
          end: () => headerRun.run,
          scrub: HEADER_SCRUB,
          onUpdate: (e) => drawHeader(e.progress, e.scroll()),
          invalidateOnRefresh: true,
        })),
        headerTrigger)
      : null
  );
}
export function redrawHeader() {
  headerTrigger && headerRun && drawHeader(headerTrigger.progress, headerTrigger.scroll());
}
