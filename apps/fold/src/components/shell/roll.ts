import { routeOf, withBase } from "@/lib/base-path";
import { useEffect } from "react";
import { setReading } from "@/components/shell/reading";
import { glideTo, jumpTo } from "@/components/shell/smooth-scroll";
import { ROLL, type RollPath } from "@/lib/pages";

// The roll: every page of the paper on one continuous scroll. The page whose view holds the
// reading line is the one being read; the address, the title and the slug bar follow it. Links to
// a page on the roll glide there instead of loading it.

/** The reading line, as a share of the window's height from the top. */
const READING_LINE = 0.4;
/** How long a glide to another page takes. */
const GLIDE_MS = 1100;
/** A glide down over a press run takes this long for four windows of travel. */
const PRESSRUN_GLIDE_MS = 5200;
/** How long a page that was gone to is held in place while the layout settles. */
const HOLD_MS = 1200;
const HOLD_RELEASE = ["touchstart", "wheel", "keydown", "pointerdown"] as const;

const withSlash = (path: string) => (path.endsWith("/") ? path : `${path}/`);
const pressMargin = (view: HTMLElement) => view.querySelector<HTMLElement>(":scope > .press-margin") ?? view;
const pressRun = (view: HTMLElement) => view.querySelector<HTMLElement>(":scope > [data-pressrun]");

export function useRoll(at: RollPath | null) {
  useEffect(() => {
    if (at === null) return;
    const root = document.documentElement;
    const views = [...document.querySelectorAll<HTMLElement>("#stories > [data-taxi-view]")];
    const paths = views.map((view) => withSlash(view.dataset.path ?? ""));
    const indexOf = (path: string) => paths.indexOf(withSlash(path));
    if (indexOf(at) < 0) return;

    let current = indexOf(at);
    let navigating = false;
    let alive = true;
    const listening = new AbortController();
    const { signal } = listening;

    /** Where a page (or an element on it named by a hash) starts on the scroll. */
    const scrollTarget = (index: number, hash = "") => {
      const view = views[index];
      const head = pressMargin(view);
      let target = head;
      if (hash.length > 1) {
        const named = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (named && view.contains(named)) target = named;
      }
      if (target === head && index === 0) return 0;
      return Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY));
    };

    /** The page whose view holds the reading line. A press run at a page's head belongs to the page before. */
    const pageOnLine = () => {
      const line = window.innerHeight * READING_LINE;
      let found = current;
      views.forEach((view, index) => {
        const box = view.getBoundingClientRect();
        const run = pressRun(view);
        const top = run && run.offsetHeight > 0 ? run.getBoundingClientRect().bottom : box.top;
        if (top <= line && box.bottom > line) found = index;
      });
      return found;
    };

    const read = (index: number, rewrite: boolean) => {
      const changed = index !== current;
      current = index;
      const path = paths[index] as RollPath;
      const page = ROLL.find((entry) => entry.path === path);
      if (page) document.title = page.title;
      setReading(path);
      if (rewrite && changed) {
        try {
          history.replaceState(null, "", withBase(path));
        } catch {}
      }
      if (changed) root.dispatchEvent(new CustomEvent("fold:page", { detail: views[index] }));
    };

    // Hold a page in place while what is above it settles (fonts, pictures), until the reader moves.
    let releaseHold = () => {};
    const hold = (index: number, hash: string) => {
      releaseHold();
      const until = performance.now() + HOLD_MS;
      let frame = 0;
      const release = () => {
        cancelAnimationFrame(frame);
        HOLD_RELEASE.forEach((type) => window.removeEventListener(type, release));
        releaseHold = () => {};
      };
      releaseHold = release;
      HOLD_RELEASE.forEach((type) => window.addEventListener(type, release, { once: true, passive: true }));
      const keep = () => {
        if (performance.now() > until) return release();
        const y = scrollTarget(index, hash);
        if (Math.abs(window.scrollY - y) > 1) jumpTo(y);
        frame = requestAnimationFrame(keep);
      };
      frame = requestAnimationFrame(keep);
    };

    const go = async (index: number, hash: string, push: boolean, ms: number) => {
      if (navigating) return;
      navigating = true;
      root.setAttribute("data-turning", "");
      releaseHold();
      const url = paths[index] + hash;
      // After this click has run its course, so a same-page anchor handler does not also take it.
      if (push && withSlash(routeOf(location.pathname)) + location.hash !== url) {
        window.setTimeout(() => alive && history.pushState(null, "", withBase(url)));
      }
      try {
        await glideTo(scrollTarget(index, hash), ms);
        if (!alive) return;
        read(index, false);
        root.dispatchEvent(new CustomEvent("fold:landed"));
        hold(index, hash);
      } finally {
        root.removeAttribute("data-turning");
        navigating = false;
      }
    };

    // Open at the page asked for.
    jumpTo(scrollTarget(current, location.hash));
    read(current, false);
    hold(current, location.hash);

    let frame = 0;
    window.addEventListener(
      "scroll",
      () => {
        frame ||= requestAnimationFrame(() => {
          frame = 0;
          if (!navigating) read(pageOnLine(), true);
        });
      },
      { passive: true, signal },
    );

    document.addEventListener(
      "click",
      (event) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
        if (!(link instanceof HTMLAnchorElement)) return;
        if (link.target || link.hasAttribute("download") || link.hasAttribute("data-taxi-ignore")) return;
        if (link.getAttribute("href")?.startsWith("#")) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || url.search) return;
        const index = indexOf(routeOf(url.pathname));
        if (index < 0) return;

        // On to the next page over a press run: glide down the run at the press's pace.
        const run = pressRun(views[index]);
        const overRun =
          (index === current + 1 ||
            (index === current && run !== null && run.getBoundingClientRect().bottom > 2)) &&
          url.hash.length <= 1 &&
          run !== null &&
          run.offsetHeight > 0;
        if (overRun) {
          event.preventDefault();
          const travel = run.offsetHeight + window.innerHeight;
          void go(index, "", true, Math.round((PRESSRUN_GLIDE_MS * travel) / (window.innerHeight * 4)));
          return;
        }
        // An anchor on the page being read is left to the browser (and the smooth scroll's anchors).
        if (index === current && url.hash.length > 1) return;
        event.preventDefault();
        if (index === current && Math.abs(window.scrollY - scrollTarget(index)) < 4) return;
        void go(index, url.hash, true, GLIDE_MS);
      },
      { signal },
    );

    window.addEventListener(
      "popstate",
      () => {
        const index = indexOf(routeOf(location.pathname));
        if (index < 0) return location.reload();
        if (index === current && location.hash.length <= 1) return;
        void go(index, location.hash, false, GLIDE_MS);
      },
      { signal },
    );

    return () => {
      alive = false;
      listening.abort();
      cancelAnimationFrame(frame);
      releaseHold();
      root.removeAttribute("data-turning");
    };
  }, [at]);
}
