import { useEffect, useRef, useState } from "react";
import { href } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { STAGE } from "@/lib/story";
import { Mark } from "./glyphs";

const LINKS = [
  ["#desk", "The desk"],
  ["#weathers", "Weathers"],
  ["#weight", "Weight"],
  ["#effects", "Side effects"],
];

/**
 * On the pinned stage every part lies in the same place, so a link to one goes to its time (data-at) instead of its
 * box. Everything else is left to the browser.
 */
function useTimes() {
  useEffect(() => {
    if (!motionOn()) return;
    const go = (hash: string) => {
      const part = hash.length > 1 && document.getElementById(hash.slice(1));
      const stage = document.querySelector<HTMLElement>(".stage");
      if (!part || !stage || !stage.contains(part)) return false;
      const at = Number(part.dataset.at ?? 0);
      scrollTo(0, (at * stage.offsetHeight) / STAGE);
      return true;
    };
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]');
      if (!link || link.pathname !== location.pathname || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (!go(link.hash)) return;
      e.preventDefault();
      history.pushState(null, "", link.hash);
    };
    const back = () => void go(location.hash);
    document.addEventListener("click", click);
    addEventListener("popstate", back);
    if (location.hash) go(location.hash);
    return () => {
      document.removeEventListener("click", click);
      removeEventListener("popstate", back);
    };
  }, []);
}

export function Header() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useTimes();

  // Away while the page goes down, back when it goes up.
  useEffect(() => {
    let last = scrollY;
    bar.current?.toggleAttribute("data-solid", last > 40);
    const scroll = () => {
      const y = scrollY;
      if (Math.abs(y - last) < 6 && y > 40) return;
      bar.current?.toggleAttribute("data-up", y > last && y > 40);
      bar.current?.toggleAttribute("data-solid", y > 40);
      last = y;
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  return (
    <header className="header" ref={bar} data-open={open ? "" : undefined}>
      <a className="logo" href={href("/")} aria-label="Mizzle, to the start">
        <Mark />
        mizzle
      </a>
      <button
        ref={button}
        type="button"
        className="header__toggle"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <button
        type="button"
        className="header__shade"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />
      <nav id="menu" aria-label="On this page">
        {LINKS.map(([to, name]) => (
          <a key={to} href={href(`/${to}`)} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}

export function Foot() {
  return (
    <footer className="foot">
      <p className="logo">
        <Mark />
        mizzle
      </p>
      <p>
        An invented machine on a real page, made to study another one: the home page of{" "}
        <a href="https://animejs.com">Anime.js</a> by Julian Garnier. The numbers on the glass are run by that
        library. Nothing here is for sale.
      </p>
      <nav aria-label="Foot of the page">
        {LINKS.map(([to, name]) => (
          <a key={to} href={href(`/${to}`)}>
            {name}
          </a>
        ))}
      </nav>
    </footer>
  );
}
