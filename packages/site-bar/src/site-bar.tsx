import { useEffect, useState } from "react";
import "./site-bar.css";

const HOME = "https://experiments.leochiu.com/";
const REPO = "https://github.com/leochiu-a/experiments";

export type SiteBarProps = {
  /** The experiment's name, as on the index. */
  name: string;
  /** Its app folder in the repository, e.g. "apps/fold". */
  source: string;
  /** For a clone: the site it recreates. */
  original?: { name: string; url: string };
  /** Distance from the bottom of the viewport, for pages with their own bottom bar. */
  bottom?: string;
  /**
   * A selector matched against <html>: while it matches, the bar stays out of the way (an intro
   * playing, say). The page's own attributes say when that is, so each experiment names them.
   */
  hideWhile?: string;
};

/** Scrolled this far down in one go, the bar slides away; any scroll back up brings it back. */
const SCROLL_HIDE = 24;

/**
 * The bar every experiment carries: back to the index, its source on GitHub, and for a clone, the
 * site it recreates. It keeps out of the reader's way: hidden while `hideWhile` matches, away while
 * they scroll down, back as soon as they scroll up.
 */
export function SiteBar({ name, source, original, bottom, hideWhile }: SiteBarProps) {
  const [held, setHeld] = useState(Boolean(hideWhile));
  const [away, setAway] = useState(false);

  useEffect(() => {
    if (!hideWhile) return;
    const root = document.documentElement;
    const check = () => setHeld(root.matches(hideWhile));
    check();
    const watch = new MutationObserver(check);
    watch.observe(root, { attributes: true });
    return () => watch.disconnect();
  }, [hideWhile]);

  useEffect(() => {
    let last = window.scrollY;
    let downBy = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      last = y;
      if (delta < 0 || y <= 0) {
        downBy = 0;
        setAway(false);
      } else if (delta > 0) {
        downBy += delta;
        if (downBy > SCROLL_HIDE) setAway(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hidden = held || away;
  return (
    <nav
      className="site-bar"
      aria-label="Experiments"
      data-hidden={hidden ? "" : undefined}
      inert={hidden}
      style={bottom ? { bottom } : undefined}
    >
      <a className="site-bar__mark" href={HOME} aria-label="All experiments">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <rect x="2" y="2" width="7" height="7" rx="1.5" />
          <rect x="11" y="2" width="7" height="7" rx="1.5" />
          <rect x="2" y="11" width="7" height="7" rx="1.5" />
          <rect x="11" y="11" width="7" height="7" rx="3.5" />
        </svg>
      </a>
      <div className="site-bar__group">
        <p className="site-bar__title">
          <span className="site-bar__name">{name}</span>
          <span className="site-bar__kind">{original ? `Clone of ${original.name}` : "Original"}</span>
        </p>
        <a className="site-bar__button" href={HOME}>
          Home
        </a>
        <a className="site-bar__button" href={`${REPO}/tree/main/${source}`} target="_blank" rel="noreferrer">
          Source
        </a>
      </div>
      {original && (
        <a className="site-bar__cta" href={original.url} target="_blank" rel="noreferrer">
          View original
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3.5 2.5h6v6M9.5 2.5 2.5 9.5" />
          </svg>
        </a>
      )}
    </nav>
  );
}
