import type { Story } from "./story";

// The index: from a card in the middle of the first painting to a title in one corner and a list in the other. Its parts
// are measured in both places once and then only pushed about, each a little after the one before it.

type Piece = {
  e: HTMLElement;
  x: number;
  dx: number;
  dy: number;
  scale: number;
  from: number;
  y0: number;
  y1: number;
  h: number;
  ink?: string;
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

export function createNav(root: HTMLElement, story: Story, moving: boolean) {
  const card = root.querySelector<HTMLElement>("[data-card]")!;
  const rows = [...card.querySelectorAll<HTMLElement>("[data-row]")];
  const bar = root.querySelector<HTMLElement>(".bar")!;
  const grounds = [...root.querySelectorAll<HTMLElement>(".bar [data-ground]")];
  let pieces: Piece[] = [];
  const places = new Map<HTMLElement, number>();
  let docks = false;
  let shown = -1;
  let active = -2;

  function measure(width: number, height: number) {
    docks = width > 900 && height > 480;
    card.removeAttribute("data-docked");
    pieces = [];
    shown = -1;
    for (const e of grounds) {
      const r = e.getBoundingClientRect();
      places.set(e, r.left + r.width / 2);
    }
    for (const e of card.querySelectorAll<HTMLElement>("[data-dock]")) e.style.transform = "";
    if (!docks) return;
    const edge = 20;
    const line = rows[0]!.offsetHeight;
    const add = (e: HTMLElement, x: number, y: number, scale: number, from: number) => {
      const r = e.getBoundingClientRect();
      pieces.push({ e, x, dx: x - r.left, dy: y - r.top, scale, from, y0: r.top, y1: y, h: r.height });
    };
    add(card.querySelector<HTMLElement>("[data-dock=title]")!, edge, 60, 0.56, 0);
    const foot = height - 74 - rows.length * line;
    rows.forEach((row, i) => {
      const name = row.querySelector<HTMLElement>("[data-dock=name]")!;
      const numeral = row.querySelector<HTMLElement>("[data-dock=numeral]")!;
      add(name, edge, foot + i * line, 1, 0.12 + i * 0.05);
      add(numeral, Math.min(width * 0.2 - 44, 168), foot + i * line, 1, 0.16 + i * 0.05);
    });
  }

  function place(scroll: number, height: number) {
    const go = docks ? clamp(scroll / (height * 0.5)) : clamp(scroll / (height * 0.4));
    if (go !== shown) {
      shown = go;
      card.style.setProperty("--out", String(clamp(go * 3)));
      card.toggleAttribute("data-docked", docks && go > 0.98);
      card.toggleAttribute("data-gone", !docks && go > 0.95);
      if (!docks) card.style.translate = `0 ${-go * height * 0.4}px`;
      else card.style.translate = "";
      for (const p of pieces) {
        const t = moving ? ease(clamp((go - p.from) / 0.55)) : go > 0.5 ? 1 : 0;
        p.e.style.transform = t
          ? `translate(${p.dx * t}px, ${p.dy * t}px) scale(${1 + (p.scale - 1) * t})`
          : "";
      }
    }
    // Dark on paper, light on paint, each piece for itself.
    for (const p of pieces) {
      const y = p.y0 + (p.y1 - p.y0) * (shown > 0.6 ? 1 : 0) + p.h * p.scale * 0.5;
      const ink = shown > 0.6 && story.ground(scroll, p.x + 20, y, false) ? "dark" : "light";
      if (ink !== p.ink) p.e.dataset.ink = p.ink = ink;
    }
    for (const e of grounds) {
      const ink = story.ground(scroll, places.get(e) ?? 0, 26, e.dataset.ground === "wide")
        ? "dark"
        : "light";
      if (e.dataset.ink !== ink) e.dataset.ink = ink;
    }
    const veil = story.veil(scroll);
    if ((bar.dataset.veil ?? "") !== veil) {
      if (veil) bar.dataset.veil = veil;
      else delete bar.dataset.veil;
    }
    const now = story.reading(scroll) - 1;
    if (now !== active) {
      active = now;
      card.toggleAttribute("data-reading", now >= 0);
      rows.forEach((row, i) => {
        row.toggleAttribute("data-active", i === now);
        const a = row.querySelector("a")!;
        if (i === now) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
  }
  return { measure, place };
}
