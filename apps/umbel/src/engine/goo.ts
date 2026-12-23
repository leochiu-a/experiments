import { motionOn } from "@/lib/motion";
import { gsap } from "./gsap";

// Labels that stick together. Every `[data-goo]` holds a row of `[data-blob]`s; between two neighbours lies
// a neck of the same colour that gets thinner as they part and lets go at a distance. Pointing at a blob
// pushes the others away from it.

const LETS_GO = 34;
const PUSH = 13;

/** The neck between the right edge of one blob and the left edge of the next, in a row `h` high. */
function neck(right: number, left: number, h: number, r: number) {
  const gap = left - right;
  if (gap >= LETS_GO) return "";
  const thin = h * 0.5 * (0.34 + 0.6 * (Math.max(0, gap) / LETS_GO));
  const [a, b, m] = [right - r, left + r, (right + left) / 2];
  const s = (m - a) * 0.5;
  return `M${a} 0C${a + s} 0 ${m - s * 0.9} ${thin} ${m} ${thin}S${b - s} 0 ${b} 0V${h}C${b - s} ${h} ${m + s * 0.9} ${h - thin} ${m} ${h - thin}S${a + s} ${h} ${a} ${h}Z`;
}

export function goo(row: HTMLElement) {
  const blobs = [...row.querySelectorAll<HTMLElement>("[data-blob]")];
  const svg = row.querySelector<SVGPathElement>("[data-neck] path");
  if (!svg || blobs.length < 2) return () => {};
  const xs = blobs.map(() => 0);
  let boxes: { left: number; right: number }[] = [];
  let height = 0;
  let round = 12;

  const draw = () => {
    blobs.forEach((blob, i) => {
      blob.style.translate = `${xs[i].toFixed(2)}px 0`;
    });
    svg.setAttribute(
      "d",
      boxes
        .slice(1)
        .map((box, i) => neck(boxes[i].right + xs[i], box.left + xs[i + 1], height, round))
        .join(""),
    );
  };
  const measure = () => {
    boxes = blobs.map((b) => ({ left: b.offsetLeft, right: b.offsetLeft + b.offsetWidth }));
    height = blobs[0].offsetHeight;
    round = Number.parseFloat(getComputedStyle(blobs[0]).borderTopLeftRadius) || 12;
    draw();
  };
  /** Which blob stands apart: the one pointed at, or none. */
  const push = (active: number) => {
    const goal = blobs.map((_, i) => (active < 0 || i === active ? 0 : i < active ? -PUSH : PUSH));
    // A pair is an icon and its words: the icon steps aside whichever of them is pointed at.
    if (blobs.length === 2 && active >= 0) goal.splice(0, 2, 0, PUSH + 3);
    if (!motionOn()) return;
    gsap.to(xs, {
      endArray: goal,
      duration: active < 0 ? 0.5 : 0.7,
      ease: active < 0 ? "power3.out" : "elastic.out(1, .55)",
      overwrite: true,
      onUpdate: draw,
    });
  };
  const over = (event: Event) => {
    const blob = (event.target as Element).closest<HTMLElement>("[data-blob]");
    if (blob) push(blobs.indexOf(blob));
  };
  const out = () => push(-1);
  // A light in the blob follows the pointer.
  const glow = (event: PointerEvent) => {
    const blob = (event.target as Element).closest<HTMLElement>("[data-blob]");
    if (!blob) return;
    const box = blob.getBoundingClientRect();
    gsap.to(blob, {
      "--gx": `${event.clientX - box.left}px`,
      "--gy": `${event.clientY - box.top}px`,
      duration: 0.35,
      overwrite: "auto",
    });
  };
  const size = new ResizeObserver(measure);
  for (const blob of blobs) size.observe(blob);
  size.observe(row);
  row.addEventListener("pointerover", over);
  row.addEventListener("pointerleave", out);
  row.addEventListener("pointermove", glow);
  row.addEventListener("focusin", over);
  row.addEventListener("focusout", out);
  return () => {
    size.disconnect();
    gsap.killTweensOf(xs);
    row.removeEventListener("pointerover", over);
    row.removeEventListener("pointerleave", out);
    row.removeEventListener("pointermove", glow);
    row.removeEventListener("focusin", over);
    row.removeEventListener("focusout", out);
  };
}
