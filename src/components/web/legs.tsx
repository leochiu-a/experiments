"use client";

import { useEffect } from "react";
import { useMotion } from "@/lib/proof";
import { runLeads } from "./leads";

/** The original drives in the leads only on the page whose story is about them. */
const LEADED_PAGE = "Leading";

/**
 * Lead between the lines of the story legs (`.page__body .legs`) on the roll. Mount it once, anywhere
 * in the paper: it finds the pages in `main#stories` once they are on the page. `?leads=off` turns it
 * off; with motion off the legs stay set as printed.
 */
export function Legs() {
  const motion = useMotion();

  useEffect(() => {
    if (!motion || new URLSearchParams(location.search).get("leads") === "off") return;
    const cleanups: (() => void)[] = [];
    for (const view of document.querySelectorAll<HTMLElement>("main#stories [data-taxi-view]")) {
      if (!view.dataset.page?.includes(LEADED_PAGE)) continue;
      const legs = view.querySelector<HTMLElement>(".page__body .legs");
      if (legs) cleanups.push(runLeads(view, legs));
    }
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [motion]);

  return null;
}
