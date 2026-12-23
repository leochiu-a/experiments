import { motionOn } from "@/lib/motion";
import { FAST, gsap, SLOW } from "./gsap";
import { hide, show } from "./reveal";
import { layersOf, redrawStill } from "./weave";

type Season = "summer" | "winter";
const OFF = { black: 1, white: 1.01 };
const ON = { summer: { black: 0.1, white: 0.72 }, winter: { black: 0.1, white: 0.72 } };

/** The knob on the arc. It follows the hand; past the middle the year turns, and let go it finds an end. */
export function seasons(root: Element) {
  const box = root.querySelector<HTMLElement>("[data-seasons]");
  const range = box?.querySelector<HTMLInputElement>("input[type=range]");
  const knob = box?.querySelector<HTMLElement>("[data-knob]");
  const arc = box?.querySelector<SVGPathElement>("[data-arc]");
  const canvas = box?.querySelector("canvas");
  if (!box || !range || !knob || !arc || !canvas) return () => {};
  let season: Season = "summer";
  const at = { v: 0 };
  const place = () => {
    const { x, y } = arc.getPointAtLength((at.v / 100) * arc.getTotalLength());
    knob.style.left = `${(x / 448) * 100}%`;
    knob.style.top = `${(y / 104) * 100}%`;
    range.value = `${at.v}`;
  };
  const text = (name: Season) => box.querySelector<HTMLElement>(`[data-season=${name}]`);
  const turn = async (to: Season) => {
    if (to === season) return;
    const [old, next] = [text(season), text(to)];
    const [from, layers] = [season, layersOf(canvas)];
    season = to;
    box.dataset.seasons = to;
    range.setAttribute("aria-valuetext", to === "summer" ? "Summer" : "Winter");
    const [summer, winter] = layers;
    const [on, off] = to === "summer" ? [summer, winter] : [winter, summer];
    if (!motionOn()) {
      Object.assign(on, ON[to]);
      Object.assign(off, OFF);
      if (old && next) [old.hidden, next.hidden] = [true, false];
      return redrawStill();
    }
    gsap.to(on, { ...ON[to], duration: SLOW, overwrite: true });
    gsap.to(off, { ...OFF, duration: SLOW, overwrite: true });
    if (!old || !next) return;
    const parts = (el: HTMLElement) => [{ kind: "head" as const, els: [el] }];
    hide(parts(old));
    await gsap.to({}, { duration: FAST });
    if (season !== to) return;
    for (const [name, el] of [
      [from, old],
      [to, next],
    ] as const)
      el.hidden = name !== to;
    show(parts(next));
  };
  const input = () => {
    gsap.killTweensOf(at);
    at.v = Number(range.value);
    place();
    if (at.v < 40) void turn("summer");
    if (at.v > 60) void turn("winter");
  };
  const rest = (v = season === "summer" ? 0 : 100) =>
    gsap.to(at, {
      v,
      duration: motionOn() ? 0.8 : 0,
      ease: "Out",
      overwrite: true,
      onUpdate: place,
      onComplete: place,
    });
  const release = () => void rest();
  const key = (event: KeyboardEvent) => {
    const to = { ArrowRight: 100, ArrowUp: 100, End: 100, ArrowLeft: 0, ArrowDown: 0, Home: 0 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    void turn(to ? "winter" : "summer");
    rest(to);
  };
  place();
  range.addEventListener("input", input);
  range.addEventListener("change", release);
  range.addEventListener("keydown", key);
  return () => {
    gsap.killTweensOf(at);
    range.removeEventListener("input", input);
    range.removeEventListener("change", release);
    range.removeEventListener("keydown", key);
  };
}
