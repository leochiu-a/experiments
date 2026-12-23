import { useEffect } from "react";
import { motionOn, useMotion } from "@/lib/proof";
import { runArrivals } from "./arrivals";
import { endOpening, runOpening } from "./opening";
import { closePressRuns, runPressRun } from "./press-run";
import { runPressView } from "./press-view";
import { runSnip } from "./snip";
import { runUnfold } from "./unfold";
import { runPlainUnfold } from "./unfold-plain";

const pageViews = () => [...document.querySelectorAll<HTMLElement>("#stories > [data-taxi-view]")];

/** The page the reader opened: the one the roll was asked for. */
const openedView = () => {
  const at = document.querySelector<HTMLElement>("#stories")?.dataset.at;
  return (
    (at && document.querySelector<HTMLElement>(`#stories > [data-taxi-view][data-path="${at}"]`)) ||
    pageViews()[0] ||
    null
  );
};

/**
 * The press: the opening run on first load, the front page unfolding, the press runs between pages,
 * arrivals (inking) as pages come up, the snip on Cut and paste, and the press view. Mounted once,
 * it works on the pages' markup. With motion off, all of it rests and the press-run gaps are closed.
 */
export function Press() {
  const motion = useMotion();

  // The opening press run. The pre-paint script has already covered the page (`html[data-press]`).
  useEffect(() => {
    const view = openedView();
    if (!view || !document.documentElement.hasAttribute("data-press")) return;
    if (!motionOn()) {
      endOpening();
      return;
    }
    return runOpening(view);
  }, []);

  useEffect(() => {
    if (!motion) {
      closePressRuns();
      return;
    }
    const plain = new URLSearchParams(location.search).get("fold") === "plain";
    const cleanups = pageViews().flatMap((view) => [
      (plain ? runPlainUnfold : runUnfold)(view),
      runArrivals(view),
      runSnip(view),
      runPressRun(view),
    ]);
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [motion]);

  useEffect(() => runPressView(), []);

  return null;
}
