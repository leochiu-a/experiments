import { useEffect } from "react";
import { motionOn, useMotion } from "@/lib/motion-store";
import { useSmoothScroll } from "@/lib/smooth-scroll";

/**
 * Section headings below the fold rise in once when their top passes 85 % of the viewport
 * (spec effect 14). The transition lives in CSS; this only flips `data-reveal`.
 */
function revealHeadings() {
  const headings = [...document.querySelectorAll<HTMLElement>("main h2")];
  const sight = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-reveal", "shown");
        sight.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -15% 0px" },
  );
  for (const heading of headings) {
    if (heading.getBoundingClientRect().top < window.innerHeight * 0.85) continue;
    heading.setAttribute("data-reveal", "wait");
    sight.observe(heading);
  }
  return () => {
    sight.disconnect();
    for (const heading of headings) heading.removeAttribute("data-reveal");
  };
}

/** The page's motion modules: smooth scroll and heading reveals. Mounted by the atlas page. */
export function Shell() {
  useSmoothScroll();
  const motion = useMotion();
  useEffect(() => {
    if (!motion || !motionOn()) return;
    return revealHeadings();
  }, [motion]);
  return null;
}
