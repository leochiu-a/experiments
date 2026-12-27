import { href } from "@/lib/base-path";

/** The watch, taken apart: 48 pictures on a canvas that stands still while the reader scrolls past. */
export const FRAMES = 48;

export function createWorks(root: HTMLElement, signal: AbortSignal) {
  const section = root.querySelector<HTMLElement>("[data-works]")!;
  const canvas = section.querySelector<HTMLCanvasElement>("[data-works-view]")!;
  const context = canvas.getContext("2d")!;
  const steps = [...section.querySelectorAll<HTMLElement>(".feature")];
  const frames: (ImageBitmap | undefined)[] = Array(FRAMES);
  let top = 0;
  let length = 1;
  let asked = false;
  let shown = -1;
  let size = "";
  let narrow = false;

  function measure(vh: number) {
    narrow = innerWidth <= 900;
    const r = section.getBoundingClientRect();
    top = r.top + scrollY;
    length = r.height - vh;
    const box = canvas.getBoundingClientRect();
    const side = Math.round(Math.min(1100, box.width * Math.min(2, devicePixelRatio)));
    if (canvas.width !== side) canvas.width = canvas.height = side;
    size = side > 700 ? "" : "s/";
    shown = -1;
  }

  async function ask() {
    asked = true;
    // Every sixth picture first, so that even a fast reader sees it come apart.
    const order = [...Array(FRAMES).keys()].toSorted((a, b) => (a % 6 ? 1 : 0) - (b % 6 ? 1 : 0) || a - b);
    const next = async (): Promise<void> => {
      const n = order.shift();
      if (n === undefined || signal.aborted) return;
      try {
        const r = await fetch(href(`/works/${size}${String(n).padStart(2, "0")}.webp`), { signal });
        const frame = await createImageBitmap(await r.blob());
        if (signal.aborted) return frame.close();
        frames[n] = frame;
        shown = -1;
      } catch {}
      return next();
    };
    await Promise.all(Array.from({ length: 5 }, next));
  }

  function place(scroll: number, vh: number) {
    const t = (scroll - top) / length;
    if (!asked && scroll > top - vh * 2.5) ask();
    if (t < -vh / length || t > 1 + vh / length) return;
    // On a narrow screen the words pass under the watch, not over it.
    for (const step of steps) {
      const y = narrow ? top + step.offsetTop - scroll : vh;
      step.style.opacity = String(Math.min(1, Math.max(0, (y - vh * 0.5) / (vh * 0.12))));
    }
    const p = Math.min(1, Math.max(0, (t - 0.04) / 0.8));
    const want = Math.round(p * (FRAMES - 1));
    if (want === shown) return;
    // The nearest picture that has come.
    let best = -1;
    for (let d = 0; d < FRAMES && best < 0; d++)
      best = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
    if (best < 0) return;
    shown = want;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(frames[best]!, 0, 0, canvas.width, canvas.height);
  }

  /** 1 while the watch stands open in front of the painting, which then has an empty place on its table. */
  const out = (scroll: number, vh: number) => {
    const ramp = (v: number) => Math.min(1, Math.max(0, v));
    return (
      ramp((scroll - top + vh * 0.62) / (vh * 0.4)) * ramp((top + length + vh * 0.5 - scroll) / (vh * 0.4))
    );
  };

  const destroy = () => {
    for (const f of frames) f?.close();
    for (const step of steps) step.style.opacity = "";
  };
  return { measure, place, out, destroy };
}
