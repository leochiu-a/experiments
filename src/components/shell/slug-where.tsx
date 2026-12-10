"use client";

import { memo, useEffect, useRef } from "react";
import { readingView } from "@/components/shell/reading";

// Where the reader is on the page being read: a scale filling as it is read, and a word on it,
// above or below the fold on the front page, how much is read on the others. The opening press
// writes its own words here while it runs, so this never renders again after the first time.
export const SlugWhere = memo(function SlugWhere() {
  const scale = useRef<HTMLSpanElement>(null);
  const where = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let shown = "";
    let frame = 0;
    const update = () => {
      frame = 0;
      const view = readingView();
      if (!view) return;
      if (root.getAttribute("data-press") === "run" || root.hasAttribute("data-run")) return;
      const top = (view.querySelector(":scope > .press-margin") ?? view).getBoundingClientRect().top;
      const span = view.getBoundingClientRect().bottom - top - window.innerHeight;
      const read = span > 0 ? Math.min(1, Math.max(0, -top / span)) : 0;
      const fixed = read.toFixed(3);
      if (fixed !== shown) {
        shown = fixed;
        scale.current?.style.setProperty("--read", fixed);
      }
      const label = where.current;
      if (!label) return;
      const fold = view.querySelector(".sheet > .fold");
      const text = fold
        ? fold.getBoundingClientRect().top < window.innerHeight * 0.5
          ? "Below the fold"
          : "Above the fold"
        : `${Math.round(read * 100)}% read`;
      if (label.textContent !== text) label.textContent = text;
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    root.addEventListener("fold:page", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.removeEventListener("fold:page", schedule);
    };
  }, []);

  return (
    <span className="slug__where">
      <span ref={scale} className="slug__scale" aria-hidden="true" />
      <span ref={where} data-slug-where="">
        Above the fold
      </span>
    </span>
  );
});
