import { SCENES, sceneIndex } from "@/lib/scenes";

// Where everything lies on the page, and from that and the scroll alone: which picture, how far it has passed into the
// next, and where the paper is. No state, so any scroll position can be reached from anywhere.

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
type Band = { top: number; bottom: number };
type Part = Band & { scene: number; opener: number; id: string };

export type Moment = {
  old: number;
  oldAt: number;
  fresh: number;
  freshAt: number;
  pass: number;
  burst: boolean;
  sheets: [number, number, number, number];
  yoyo: number;
};

/** How far a torn edge can stray from its line (engine/glsl.ts, tear). */
export const RAG = 140;

export function createStory(root: HTMLElement, tear: (x: number, bottom: boolean) => number) {
  let vh = 1;
  let parts: Part[] = [];
  let papers: Band[] = [];
  let panels: (Band & { plain: boolean })[] = [];

  const band = (e: Element): Band => {
    const r = e.getBoundingClientRect();
    return { top: r.top + scrollY, bottom: r.bottom + scrollY };
  };
  function measure(height: number) {
    vh = height;
    const opening = root.querySelector<HTMLElement>("[data-opening]")!;
    parts = [
      { ...band(opening), scene: 0, opener: opening.offsetHeight, id: "top" },
      ...[...root.querySelectorAll<HTMLElement>("[data-chapter]")].map((e) => ({
        ...band(e),
        scene: sceneIndex(e.dataset.chapter!),
        opener: e.querySelector<HTMLElement>("[data-opener]")!.offsetHeight,
        id: e.id,
      })),
    ];
    papers = [...root.querySelectorAll("[data-paper]")].map(band);
    panels = [...root.querySelectorAll<HTMLElement>("[data-panel]")].map((e) => ({
      ...band(e),
      plain: "plain" in e.dataset,
    }));
  }

  function at(scroll: number): Moment {
    let n = 0;
    while (n + 1 < parts.length && parts[n + 1]!.top - scroll < vh) n++;
    const here = parts[n]!;
    const before = parts[Math.max(0, n - 1)]!;
    const seen = (p: Part) =>
      p.scene === 0 ? clamp(scroll / p.opener) : clamp((scroll + vh - p.top) / (p.opener + vh));
    const near = here.top - scroll;
    let pass = 1;
    if (n === 1) pass = clamp((vh - near - vh * 0.06) / (vh * 0.66));
    else if (n > 1) pass = clamp((vh - near) / (vh * 0.94));
    // Paper between two pictures: the next one is already behind it, still a drawing.
    const parted = n > 0 && papers.some((p) => Math.abs(p.bottom - here.top) < 4);
    const sheets: Moment["sheets"] = [0, 0, 0, 0];
    papers
      .filter((p) => p.top - scroll < vh + RAG && p.bottom - scroll > -RAG)
      .slice(0, 2)
      .forEach((p, i) => {
        sheets[i * 2] = p.top - scroll;
        sheets[i * 2 + 1] = p.bottom - scroll;
      });
    return {
      old: parted ? here.scene : before.scene,
      oldAt: seen(parted ? here : before),
      fresh: here.scene,
      freshAt: seen(here),
      pass,
      burst: n === 1,
      sheets,
      yoyo: clamp(scroll / (vh * 0.62)),
    };
  }

  /** The chapter being read, 0 before the first. */
  const reading = (scroll: number) => parts.findLastIndex((p) => p.top - scroll < vh * 0.5);

  /** What lies behind something at this place in the window: a painting, or paper (across the page, or a panel). */
  const ground = (scroll: number, x: number, y: number, wide: boolean) =>
    papers.some((p) => p.top - scroll + tear(x, false) < y && p.bottom - scroll + tear(x, true) > y) ||
    (wide && panels.some((p) => p.top - scroll < y && p.bottom - scroll > y));

  /** What fills the whole strip under the bar, if one thing does. */
  const veil = (scroll: number) => {
    const fills = (b: Band) => b.top - scroll < 4 && b.bottom - scroll > 78;
    const panel = panels.find(fills);
    if (panel) return panel.plain ? "paper" : "panel";
    return papers.some((p) => p.top + RAG - scroll < 4 && p.bottom - RAG - scroll > 78) ? "paper" : "";
  };

  return { measure, at, veil, reading, ground, scenes: SCENES.length };
}
export type Story = ReturnType<typeof createStory>;
