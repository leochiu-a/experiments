"use client";

import { useLayoutEffect, useRef } from "react";
import { useMotion } from "@/lib/proof";

/**
 * The run of paper ahead of a page, where the press prints it as the reader scrolls (200lvh "over",
 * 300lvh otherwise, from fold.css). With motion off there is no press run, so the space closes up
 * (bundle `sn`, `S`). If the page was already scrolled past, the scroll moves with it so the reader
 * keeps their place.
 */
export function PressRun({ kind }: { kind: "over" | "line" }) {
  const motion = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const height = useRef<number | null>(null);

  useLayoutEffect(() => {
    const run = ref.current;
    if (!run) return;
    const before = height.current;
    const after = run.offsetHeight;
    height.current = after;
    if (before === null || before === after) return;
    const view = run.closest<HTMLElement>("[data-taxi-view]");
    if (!view?.previousElementSibling) return;
    const delta = after - before;
    const head = view.querySelector(":scope > .press-margin") ?? view;
    // Where the page head stood before the run was taken out or put back.
    const passed = head.getBoundingClientRect().top - delta <= 1;
    if (!passed) return;
    const frame = requestAnimationFrame(() => window.scrollTo({ top: window.scrollY + delta, behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [motion]);

  return <div ref={ref} className="pressrun" data-pressrun={kind} aria-hidden="true" hidden={!motion} />;
}
