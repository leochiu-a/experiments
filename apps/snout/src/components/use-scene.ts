import { useEffect, type DependencyList } from "react";

/**
 * Runs a scene in the browser once the lettering is in. `start` returns what stops it. Its first line must be
 * `if (import.meta.env.SSR) return;`: that keeps canvas, three.js and GSAP code out of the Worker's bundle.
 */
export function useScene(start: () => Promise<(() => void) | void>, deps: DependencyList = []) {
  useEffect(() => {
    if (import.meta.env.SSR) return;
    let gone = false;
    let stop: (() => void) | void;
    void (async () => {
      const { fontsIn } = await import("@/engine/passage");
      await fontsIn();
      if (gone) return;
      stop = await start();
      if (gone) stop?.();
    })();
    return () => {
      gone = true;
      stop?.();
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
