import { useEffect, useRef, useState } from "react";
import { Go, Img, Spiral } from "@/components/ui";
import { NAV } from "@/lib/copy";
import { motionOn } from "@/lib/motion";
import { COIL, MARK } from "@/lib/spiral";

/** The map lines behind every page. */
export function Contours() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (import.meta.env.SSR || !host.current || !motionOn()) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const el = host.current;
    void import("@/engine/contours").then(({ contours }) => {
      if (!gone) stop = contours(el);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return <div className="contours" ref={host} aria-hidden="true" />;
}

/** What lies over the page on the first load and between pages. */
export const Cover = () => (
  <div className="cover" data-cover="full" aria-hidden="true">
    <svg className="cover__coil" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice">
      <path data-coil d={COIL.path} pathLength={1000} strokeWidth={COIL.width} />
    </svg>
    <svg className="cover__mark" viewBox="-25 -25 50 50">
      <path data-mark d={MARK} pathLength={1000} />
    </svg>
    <p className="cover__count" data-count />
  </div>
);

export function Header() {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState<string | null>(null);

  // Out of the way while the page goes down, back when it goes up, and never without a ground of its own over words.
  useEffect(() => {
    let last = scrollY;
    const look = () => {
      const el = bar.current;
      if (!el) return;
      const y = scrollY;
      if (Math.abs(y - last) > 4 || y < 8) {
        el.toggleAttribute("data-away", y > last && y > innerHeight * 0.2);
        last = y;
      }
      el.toggleAttribute("data-solid", y > 8);
      const parts = document.querySelectorAll<HTMLElement>("[data-tone]");
      let tone = document.documentElement.dataset.ground;
      for (const part of parts) {
        const { top, bottom } = part.getBoundingClientRect();
        if (top <= 40 && bottom > 40) tone = part.dataset.tone;
      }
      el.dataset.on = tone;
    };
    look();
    addEventListener("scroll", look, { passive: true });
    document.documentElement.addEventListener("whorl:open", look);
    return () => {
      removeEventListener("scroll", look);
      document.documentElement.removeEventListener("whorl:open", look);
    };
  }, []);

  const show = () => {
    menu.current?.showModal();
    document.documentElement.dataset.menu = "";
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    delete document.documentElement.dataset.menu;
    // The sheet goes up first (styles/chrome.css), then the dialog is really closed.
    setTimeout(() => menu.current?.close(), motionOn() ? 550 : 0);
  };

  return (
    <>
      <header className="bar" ref={bar}>
        <Go link={{ label: "Otis Whorl, home", to: "/" }} className="bar__name">
          <em>Otis</em> <span>Whorl</span>
        </Go>
        <Go link={{ label: "Nights", to: "/wall/", hash: "nights" }} className="bar__pill">
          Next night
        </Go>
        <button type="button" className="burger" aria-label="Menu" aria-expanded={open} onClick={show}>
          <i />
          <i />
        </button>
      </header>
      <dialog
        className="menu"
        ref={menu}
        data-open={open || undefined}
        aria-label="Menu"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <button type="button" className="burger" aria-label="Close menu" onClick={close}>
          <i />
          <i />
        </button>
        <div className="menu__pictures" aria-hidden="true">
          {NAV.map(({ img, label }) => (
            <span key={label} className="duo" data-lit={over === label || undefined}>
              <Img name={img} alt="" />
            </span>
          ))}
        </div>
        <nav aria-label="Main">
          <ul>
            {NAV.map((link) => (
              <li
                key={link.label}
                onPointerEnter={() => setOver(link.label)}
                onPointerLeave={() => setOver(null)}
                onFocus={() => setOver(link.label)}
                onBlur={() => setOver(null)}
              >
                <Go link={link} onClick={close} />
              </li>
            ))}
          </ul>
          <Spiral className="mark" />
          <p>Garden snail. On walls since 2021.</p>
        </nav>
      </dialog>
    </>
  );
}
