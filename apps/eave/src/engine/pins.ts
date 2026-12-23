import { motionOn } from "@/lib/motion";
import { FAST, gsap, MID } from "./gsap";

/** Rings go out from the pins on the picture; pointing at one, or tabbing to it, holds up its card. */
export function pins(root: Element) {
  const undo: (() => void)[] = [];
  for (const pin of root.querySelectorAll<HTMLElement>("[data-pin]")) {
    const tip = root.querySelector<HTMLElement>(`[data-tip="${pin.dataset.pin}"]`);
    if (!tip) continue;
    const rings = pin.querySelectorAll(":scope > i");
    if (motionOn())
      gsap.fromTo(
        rings,
        { scale: 1, opacity: 1 },
        { scale: 1.6, opacity: 0, duration: 2.4, ease: "Out", stagger: { each: 1.2, repeat: -1 } },
      );
    // The card stands beside the pin on the side with room, and leans after the pointer.
    const place = (event?: PointerEvent) => {
      const box = pin.getBoundingClientRect();
      const right = box.right + 12 + tip.offsetWidth < innerWidth - 12;
      const x = right ? box.right + 12 : box.left - 12 - tip.offsetWidth;
      const y = Math.min(innerHeight - tip.offsetHeight - 12, Math.max(12, box.top - tip.offsetHeight / 2));
      const lean = event ? (event.clientX - box.left - box.width / 2) * 0.4 : 0;
      gsap.to(tip, { x: x + lean, y, duration: tip.style.visibility === "visible" ? 0.3 : 0, ease: "Out" });
    };
    const over = () => {
      place();
      pin.setAttribute("data-on", "");
      gsap.fromTo(
        tip,
        { scale: 0.6, rotate: -8, opacity: 0, transformOrigin: "left center" },
        {
          visibility: "visible",
          scale: 1,
          rotate: 0,
          opacity: 1,
          duration: motionOn() ? MID : 0,
          ease: "Out",
        },
      );
    };
    const out = () => {
      pin.removeAttribute("data-on");
      gsap.to(tip, {
        scale: 0.8,
        opacity: 0,
        duration: motionOn() ? FAST : 0,
        ease: "In",
        onComplete: () => gsap.set(tip, { visibility: "hidden" }),
      });
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") out();
    };
    pin.addEventListener("pointerenter", over);
    pin.addEventListener("pointermove", place);
    pin.addEventListener("pointerleave", out);
    pin.addEventListener("focus", over);
    pin.addEventListener("blur", out);
    pin.addEventListener("keydown", key);
    undo.push(() => {
      pin.removeEventListener("pointerenter", over);
      pin.removeEventListener("pointermove", place);
      pin.removeEventListener("pointerleave", out);
      pin.removeEventListener("focus", over);
      pin.removeEventListener("blur", out);
      pin.removeEventListener("keydown", key);
    });
  }
  return () => undo.forEach((fn) => fn());
}
