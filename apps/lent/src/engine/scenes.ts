import { LIFE } from "@/lib/copy";
import { clamp, ease, lerp } from "@/lib/math";
import { heart, ringPlace } from "./crowd";

// What moves in each scene, as a function of how many windows the reader has scrolled into it. Every value follows
// from that number alone, so the page can be entered anywhere and run backwards.

export type Size = { width: number; height: number };
export type Move = {
  /** Called with the windows scrolled into the scene, from -1 (just below) to its length. */
  at?: (u: number) => void;
  /** How much of the drifting field is there. */
  field?: (u: number) => number;
  /** A picture that fills the window lies under the header. */
  dark?: (u: number) => boolean;
  ground?: (u: number) => string | null;
};
type Make = (scene: HTMLElement, size: Size) => Move;

const one = <T extends HTMLElement>(root: HTMLElement, name: string) => root.querySelector<T>(name)!;
const put = (el: HTMLElement, transform: string, opacity?: number) => {
  el.style.transform = transform;
  if (opacity !== undefined) {
    el.style.opacity = String(opacity);
    el.style.visibility = opacity < 0.01 ? "hidden" : "";
  }
};

/** The picture in its frame, 0, to the picture that fills the window, 1. Laid out large and scaled down: that stays sharp. */
function painting(scene: HTMLElement, { width: W, height: H }: Size, focus: number) {
  const figure = one(scene, ".framed");
  const picture = one<HTMLImageElement>(scene, "[data-painting]");
  const caption = one(scene, "figcaption");
  const ratio = picture.width / picture.height;
  picture.style.width = "";
  const from = { x: figure.offsetLeft, y: figure.offsetTop, w: figure.offsetWidth };
  const wide = Math.max(W, H * ratio);
  picture.style.width = `${wide}px`;
  const end = Number(scene.style.getPropertyValue("--windows")) - 1;
  return (u: number, open: number, down: number) => {
    const x = lerp(0, -(wide - W) * focus - from.x, open);
    const y = lerp(0, -(wide / ratio - H) * down - from.y, open);
    put(picture, `translate(${x}px, ${y}px) scale(${lerp(from.w / wide, 1, open)})`);
    // The caption keeps away from the bar at the foot as it comes and from the header as it goes.
    const here = ease(-0.25, -0.05, u) * (1 - ease(end + 0.1, end + 0.3, u));
    put(caption, "", here * (1 - ease(0, 0.12, open)));
  };
}

const pot: Make = (scene, size) => {
  const show = painting(scene, size, 0.66);
  const years = one(scene, "[data-years]");
  const [line, label] = [one(years, "i"), one(years, "b")];
  const ledger = one(scene, "[data-ledger]");
  const page = ledger.firstElementChild as HTMLElement;
  const row = one(page, "span");
  const [first, last] = [LIFE[0].year, LIFE[LIFE.length - 1].year];
  // The entry on the page, as shares of the picture.
  const entry = { x: 0.72, y: 0.4545 };
  const open = (u: number) => ease(9.4, 10.4, u) * (1 - ease(17.75, 18.5, u));
  return {
    at(u) {
      show(u, open(u), lerp(0.3, 0.62, ease(14.8, 17.6, u)));
      const n = clamp(u / 1.04, 0, LIFE.length - 1);
      const i = Math.min(Math.floor(n), LIFE.length - 2);
      const year = lerp(LIFE[i].year, LIFE[i + 1].year, ease(0.7, 1, n - i));
      const part = (year - first) / (last - first);
      line.style.transform = `scaleX(${part})`;
      label.style.left = `${part * 100}%`;
      label.style.transform = `translateX(${-part * 100}%)`;
      label.textContent = String(Math.round(year));
      put(years, "", ease(-0.3, 0, u) * (1 - ease(9.2, 9.4, u)));

      const up = (1 - ease(11.4, 12.4, u)) * 1.1 - ease(14.6, 15.3, u) * 1.1;
      put(ledger, `translateY(${up * size.height}px)`, Math.abs(up) < 1.09 ? 1 : 0);
      const near = ease(13, 13.9, u);
      const k = lerp(1, 2.4, near) / 2.4;
      const frame = { w: ledger.offsetWidth, h: ledger.offsetHeight };
      const x = lerp(0, frame.w / 2 - entry.x * frame.w * 2.4, near);
      const y = lerp(0, frame.h / 2 - entry.y * frame.h * 2.4, near);
      page.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
      row.style.opacity = String(near);
    },
    field: (u) => Math.max(1 - ease(9.3, 9.8, u), ease(18.3, 18.6, u)),
    dark: (u) => open(u) > 0.88 && u < 18.6,
  };
};

const hands: Make = (scene, { height: H }) => {
  const box = one(scene, "[data-hands]");
  const [from, picture, to] = [...box.children] as HTMLElement[];
  const texts = scene.querySelectorAll(".middle [data-cue]").length;
  const s = texts * 1.5 - 0.2;
  // When the stage lets go, the names fade before they get to the header.
  const end = Number(scene.style.getPropertyValue("--windows")) - 1;
  return {
    at(u) {
      put(picture, `translateY(${(1 - ease(s, s + 0.8, u)) * H}px)`, u < s ? 0 : 1);
      const change = ease(s + 1.1, s + 2.2, u);
      put(
        from,
        `scale(${lerp(1, 0.36, change)})`,
        ease(s + 0.35, s + 0.8, u) * (1 - ease(end + 0.05, end + 0.2, u)),
      );
      put(
        to,
        `scale(${lerp(0.36, 1, change)})`,
        ease(s + 1.1, s + 1.5, u) * (1 - ease(end + 0.25, end + 0.5, u)),
      );
    },
  };
};

const dealers: Make = (scene, { width: W, height: H }) => {
  const [first, second] = [...one(scene, "[data-doors]").children] as HTMLElement[];
  const captions = scene.querySelectorAll<HTMLElement>("figcaption");
  const end = Number(scene.style.getPropertyValue("--windows")) - 1;
  const sides = [...one(scene, "[data-sides]").children] as HTMLElement[];
  return {
    at(u) {
      const rise = 1 - ease(0.9, 1.7, u);
      const pair = ease(2.4, 3.1, u);
      const half = (second.offsetLeft - first.offsetLeft) / 2;
      put(first, `translate(${(1 - pair) * half}px, ${rise * H}px)`, u < 0.9 ? 0 : 1);
      put(second, `translateX(${(1 - pair) * (W / 2)}px)`, ease(0.15, 0.7, pair));
      for (const el of captions) put(el, "", 1 - ease(end + 0.08, end + 0.25, u));
      sides.forEach((el, i) => {
        const drift = (1.9 - u) * (40 + i * 26);
        const out = pair * W * 0.2 * (i % 2 ? 1 : -1);
        const seen = ease(1.1 + i * 0.12, 1.6 + i * 0.12, u) * (1 - pair) * (i > 1 ? 0.3 : 1);
        put(el, `translate(${out}px, ${drift + rise * H * 0.4}px)`, seen);
      });
    },
  };
};

const barrow: Make = (scene, size) => {
  const show = painting(scene, size, 0.72);
  const { width: W, height: H } = size;
  const picture = one(scene, "[data-painting]");
  const owners = [...scene.querySelectorAll<HTMLElement>("[data-owner]")];
  const nobody = one(scene, "[data-nobody]");
  const names = [...one(scene, "[data-passing]").children] as HTMLElement[];
  // The names are gone before they get to the header. On a phone they pass over the picture, which steps back for them.
  const small = W < 1000;
  const caption = one(scene, "figcaption");
  const open = (u: number) => ease(7.7, 8.6, u) * (1 - ease(11.05, 11.85, u));
  return {
    at(u) {
      show(u, open(u), lerp(0.62, 0.9, ease(8.6, 11, u)));
      for (const owner of owners)
        put(
          owner,
          `translateY(${-ease(0.7, 1.7, u) * H * 0.7}px)`,
          ease(-0.5, -0.1, u) * (1 - ease(0.95, 1.2, u)),
        );
      names.forEach((el, i) => {
        const y = 1.9 + i * 0.5 - u;
        put(el, `translateY(${y * H * 0.62}px)`, 1 - (y > 0 ? ease(0.5, 0.72, y) : ease(0.2, 0.34, -y)));
      });
      put(nobody, `translateX(${lerp(W, -W * 1.05, clamp((u - 4.9) / 2.6))}px)`, u > 4.9 && u < 7.5 ? 1 : 0);
      if (small) {
        const away = ease(1.2, 1.6, u) * (1 - ease(4.9, 5.4, u));
        picture.style.opacity = String(1 - 0.72 * away);
        if (away > 0) put(caption, "", 1 - away);
      }
    },
    dark: (u) => open(u) > 0.88,
    ground: (u) => (u > 11.2 ? "white" : null),
  };
};

const loans: Make = (scene, { width, height }) => {
  const small = width < 1000;
  const { y, r } = heart(width, height);
  scene.style.setProperty("--below", `${y + r}px`);
  for (const ring of scene.querySelectorAll<HTMLElement>("[data-ring]")) {
    const buttons = [...ring.querySelectorAll<HTMLElement>("[data-group]")];
    buttons.forEach((el, k) => {
      const place = ringPlace(k, buttons.length, width, height);
      const [cos, sin] = [Math.cos(place.a), Math.sin(place.a)];
      const out = 20;
      el.style.left = `${place.x + cos * out}px`;
      el.style.top = `${place.y + sin * out}px`;
      // The side that faces the ring touches it.
      const ax = small || Math.abs(cos) < 0.2 ? -50 : cos > 0 ? 0 : -100;
      const ay = small ? -50 : Math.abs(sin) > 0.7 ? (sin > 0 ? 0 : -100) : -50;
      el.style.transform = `translate(${ax}%, ${ay}%)`;
      el.dataset.side = Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "right" : "left";
    });
  }
  return {};
};

/** Words that scroll with the page are gone before they get to the header. */
const fades = (scene: HTMLElement, from: number, to: number): Move => {
  const words = one(scene, "[data-clear]");
  return { at: (u) => put(words, "", 1 - ease(from, to, u)), field: () => 1 };
};

export const SCENES: Record<string, Make> = {
  hero: (scene) => fades(scene, 0.08, 0.26),
  pot,
  street: (scene) => fades(scene, 0.36, 0.54),
  rest: () => ({ field: (u) => 1 - ease(1.9, 2.3, u) }),
  corkscrew: hands,
  chairs: hands,
  dealers,
  barrow,
  loans,
  open: () => ({ field: (u) => 1 - ease(1.2, 1.8, u) }),
  end: () => ({}),
};
/** The scene in which the crowd stands, and how long it does. */
export const CROWD_SCENE = "loans";
export const CROWD_LASTS = 19.7;
