import { flushSync } from "react-dom";
import { motionOn } from "@/lib/motion";
import { FAST, gsap, MID, ScrollTrigger } from "./gsap";

/** Changes the list of nests: the old cards go, the count runs to its new number, the new ones come. */
export function swapList(list: HTMLElement, count: HTMLElement, to: number, change: () => void) {
  if (!motionOn()) return change();
  const from = Number(count.textContent);
  const { height } = list.getBoundingClientRect();
  gsap.to(list.children, {
    opacity: 0,
    duration: FAST,
    ease: "In",
    overwrite: true,
    onComplete: () => {
      // React writes the new cards before this frame ends, so they can be hidden before they are seen.
      flushSync(change);
      gsap.fromTo(
        list.children,
        { opacity: 0, y: "2vw" },
        { opacity: 1, y: 0, duration: MID, ease: "Out", stagger: { amount: 0.4 }, clearProps: "all" },
      );
      gsap.fromTo(
        list,
        { height },
        {
          height: "auto",
          duration: MID,
          ease: "InOut",
          clearProps: "height",
          onComplete: () => ScrollTrigger.refresh(true),
        },
      );
      const number = { at: from };
      gsap.to(number, {
        at: to,
        duration: MID,
        ease: "Out",
        onUpdate: () => {
          count.textContent = `${Math.round(number.at)}`;
        },
      });
    },
  });
}
