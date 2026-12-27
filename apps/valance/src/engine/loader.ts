import { gsap } from "./gsap";

// The cover of the first visit: route lines, the mark, and how much of the film has come. It lifts when the page
// can be scrolled, and after three seconds in any case.

const root = () => document.documentElement;

export const progress = (part: number) => {
  const el = document.querySelector<HTMLElement>("[data-progress]");
  if (!el) return;
  const now = Math.max(Number(el.dataset.progress), Math.round(part * 100));
  el.dataset.progress = String(now);
  el.textContent = `${String(now).padStart(3, "0")} %`;
  el.parentElement?.style.setProperty("--part", String(now / 100));
};

export async function lift(ready: Promise<unknown>) {
  if (!("loading" in root().dataset)) return;
  const wait = (s: number) => new Promise<void>((done) => gsap.delayedCall(s, () => done()));
  await Promise.all([wait(0.9), Promise.race([ready.catch(() => {}), wait(2.6)])]);
  progress(1);
  await wait(0.15);
  const cover = document.querySelector<HTMLElement>("[data-cover]");
  delete root().dataset.loading;
  if (!cover) return;
  cover.dataset.lifting = "";
  await wait(0.8);
  delete cover.dataset.lifting;
}
