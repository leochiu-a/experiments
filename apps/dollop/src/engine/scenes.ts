import type { Peak } from "@/lib/copy";
import { clamp, ease, lerp } from "@/lib/math";
import type { Look, Tone } from "./world";

const hex = (h: string) =>
  [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
const PALE: Tone = {
  top: hex("#a3a7b0"),
  bottom: hex("#dfe1e5"),
  light: hex("#fdfcfa"),
  shade: hex("#bcc1ca"),
};
const DEEP: Tone = {
  top: hex("#5d5155"),
  bottom: hex("#463b40"),
  light: hex("#82767a"),
  shade: hex("#443a3f"),
};

export type Size = { width: number; height: number };
export type Page = {
  /** Reads the layout again. */
  measure: () => void;
  look: (y: number, size: Size) => Look;
};

const top = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;
const find = (page: HTMLElement, name: string) => page.querySelector<HTMLElement>(`[data-scene="${name}"]`)!;
const base = (at: number, back: number, seen: number, steam: number): Look => ({
  tones: [PALE, PALE],
  line: 99999,
  range: { seen, at, back, colour: 1, salt: 0 },
  steam,
  veil: 0,
  clear: [],
});

/** The page for a wrong address: the range from further off. */
export const nowhere = (at: number) => base(at, 0.7, 1, 0.5);

/** From the mash through the steam, down past the boat, once round the world, and under the parsley. */
export function home(page: HTMLElement): Page {
  let who = 0;
  let cards = 0;
  let world = 0;
  let night = 0;
  let herbs = 0;
  return {
    measure() {
      who = top(find(page, "who"));
      cards = top(find(page, "cards"));
      world = top(find(page, "world"));
      night = top(find(page, "night"));
      herbs = top(find(page, "herbs"));
    },
    look(y, { width: W, height: H }) {
      const phone = W < 1000;
      const look = base(
        0,
        clamp(y / (who + H * 0.2)) * 1.3,
        1 - ease(who, who + H * 0.8, y),
        ease(who - H * 0.8, who + H * 0.1, y) * (1 - ease(world, world + H * 0.3, y)),
      );
      look.tones = [PALE, DEEP];
      look.line = cards - y - H * 0.12;
      const p = (y - (cards - H * 0.9)) / (world - cards + H * 0.9);
      if (p > 0 && p < 1.02) {
        // It comes up from below with the first card, keeps the reader company and is lost in the dark at the end.
        const long = phone ? W * 1.02 : Math.min(W * 0.5, H * 0.82);
        const enter = 1 - ease(0, 0.3, p);
        look.vessel = {
          name: "boat",
          seen: 1 - ease(0.84, 0.97, p),
          x: phone ? W * lerp(0.66, 0.5, p) : W * lerp(0.7, 0.62, p),
          y: H * ((phone ? 0.74 : 0.62) + enter * 0.75 - ease(0.35, 1, p) * (phone ? 0.05 : 0.2)),
          wide: long,
          turn: -0.03 + 0.05 * Math.sin(p * 9),
          steam: true,
        };
      }
      const g = (y - world) / (night - world);
      if (y > world - H * 0.95 && y < herbs + H * 0.2) {
        // It comes with its headline, below it, and rises once that has gone by.
        const r = phone ? H * 0.52 : Math.max(H * 0.86, W * 0.54);
        const crown = 0.68 + Math.max(0, world - y) / H - 0.52 * ease(world, world + H * 0.85, y);
        look.sprout = {
          seen: ease(world - H * 0.85, world + H * 0.05, y),
          x: W * lerp(phone ? 0.6 : 0.62, 0.5, clamp(g)),
          y: H * crown + r,
          r,
          spin: lerp(-0.25, 1.75, (y - world + H) / (night - world + H)),
          tilt: 0.14,
          night: ease(night - H * 0.75, night - H * 0.1, y),
        };
      }
      const under = ease(herbs - H * 0.45, herbs + H * 0.35, y);
      if (under > 0) look.herbs = { seen: under, shift: (y - herbs) / H };
      return look;
    },
  };
}

/** One mountain, and what floats at its foot. */
export function peak(page: HTMLElement, index: number, { vessel, deep, shine }: Peak): Page {
  let sea = 0;
  let end = 0;
  return {
    measure() {
      sea = top(find(page, "sea"));
      end = sea + find(page, "sea").offsetHeight;
    },
    look(y, { width: W, height: H }) {
      const phone = W < 1000;
      const look = base(
        index,
        clamp(y / sea) * 1.1,
        1 - ease(sea - H * 0.45, sea - H * 0.2, y),
        ease(sea - H * 1.3, sea - H * 0.8, y) * (1 - ease(sea - H * 0.4, sea, y)),
      );
      const seen = ease(sea - H * 1.05, sea - H * 0.4, y);
      if (seen > 0) look.sea = { seen, deep, shine, travel: y / H, wake: 1 };
      const p = clamp((y - sea - H * 0.1) / (end - sea - H * 1.1));
      if (seen > 0.9) {
        const long = phone ? W * 1.25 : Math.min(W * 0.62, H * 1.05);
        look.vessel = {
          name: vessel,
          seen: 1,
          x: W * (phone ? lerp(0.9, 0.5, ease(0, 0.62, p)) : lerp(0.86, 0.72, ease(0, 0.62, p))),
          y: lerp(H + long * 0.42, H * 0.5, ease(0, 0.6, p)) - H * 0.1 * ease(0.6, 1, p),
          wide: long,
          turn: lerp(0.86, 0.02, ease(0.05, 0.75, p)),
          steam: false,
        };
      }
      return look;
    },
  };
}
