import { useEffect, useRef, useState } from "react";
import { MENUS } from "@/lib/copy";
import { Go, Img, Mark, Notch, Routes } from "./ui";

/** The cover of the first visit (engine/loader.ts). */
export const Cover = () => (
  <div className="cover" data-cover="" aria-hidden="true">
    <Routes />
    <p className="cover__name">
      <Mark />
      <span>Valance</span>
    </p>
    <p className="cover__count">
      <span data-progress="0">000 %</span>
      <i />
    </p>
  </div>
);

export function Header() {
  const [open, setOpen] = useState<number | null>(null);
  const [entry, setEntry] = useState(0);
  const [away, setAway] = useState(false);
  const bar = useRef<HTMLElement>(null);

  // It leaves while the page goes down and comes back when it goes up, so it never lies on what is being read.
  useEffect(() => {
    let last = scrollY;
    const look = () => {
      const y = scrollY;
      if (Math.abs(y - last) < 6) return;
      const down = y > last && y > 80;
      last = y;
      if (
        down &&
        bar.current?.contains(document.activeElement) &&
        document.activeElement?.matches(":focus-visible")
      )
        return;
      setAway(down);
      if (down) setOpen(null);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(null);
    };
    const press = (event: PointerEvent) => {
      if (event.target instanceof Node && !bar.current?.contains(event.target)) setOpen(null);
    };
    addEventListener("scroll", look, { passive: true });
    addEventListener("keydown", key);
    addEventListener("pointerdown", press);
    return () => {
      removeEventListener("scroll", look);
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", press);
    };
  }, []);

  const show = (i: number) => {
    setOpen(i);
    setEntry(0);
  };
  const menu = open !== null && open >= 0 ? MENUS[open] : null;
  const picked = menu?.entries[entry];

  return (
    <header
      ref={bar}
      className="bar"
      data-away={away && open === null ? "" : undefined}
      onFocus={() => setAway(false)}
      onPointerLeave={(event) => event.pointerType === "mouse" && open !== -1 && setOpen(null)}
    >
      <div className="bar__row">
        <Go link={{ label: "Valance", to: "/" }} className="bar__name" aria-label="Valance, to the start">
          <Mark />
          <span>Valance</span>
        </Go>
        <nav className="bar__nav" aria-label="Site">
          {MENUS.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-expanded={open === i}
              aria-controls="bar-panel"
              onPointerEnter={(event) => event.pointerType === "mouse" && show(i)}
              onClick={(event) => (open === i && event.detail === 0 ? setOpen(null) : show(i))}
            >
              {label}
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="m1.5 3 3.5 3.5L8.5 3" />
              </svg>
            </button>
          ))}
        </nav>
        <div className="bar__calls">
          <Go link={{ label: "How late?", to: "/", hash: "late" }} className="call call--lamp" />
          <Go link={{ label: "Write a ticket", to: "/", hash: "ticket" }} className="call" />
        </div>
        <button
          type="button"
          className="bar__more"
          aria-expanded={open === -1}
          aria-controls="bar-panel"
          onClick={() => setOpen(open === -1 ? null : -1)}
        >
          <span className="sr-only">Menu</span>
          <i />
          <i />
        </button>
      </div>
      <div className="bar__panel" id="bar-panel" data-menu="" hidden={open === null}>
        {menu && picked && (
          <>
            <ul>
              {menu.entries.map((one, i) => (
                <li key={one.label}>
                  <Go
                    link={one}
                    data-on={i === entry ? "" : undefined}
                    onPointerEnter={() => setEntry(i)}
                    onFocus={() => setEntry(i)}
                    onClick={() => setOpen(null)}
                  >
                    {one.label}
                    <span aria-hidden="true">›</span>
                  </Go>
                </li>
              ))}
            </ul>
            <div className="bar__about" key={picked.label}>
              <p>{picked.text}</p>
              <Img name={`${picked.img}-small`} alt="" width={600} height={400} loading="eager" />
            </div>
          </>
        )}
        {open === -1 && (
          <ul className="bar__all">
            {MENUS.flatMap(({ entries }) => entries).map((one) => (
              <li key={one.label}>
                <Go link={one} onClick={() => setOpen(null)}>
                  {one.label}
                </Go>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}

export const Footer = () => (
  <footer className="foot">
    <Notch at="top" />
    <Routes />
    <div className="foot__call">
      <h2 className="title" data-rise="">
        The 18:42 is standing by the slipper.
      </h2>
      <Go link={{ label: "Write yourself a ticket", to: "/", hash: "ticket" }} className="btn btn--ghost" />
    </div>
    <div className="foot__row">
      <p className="foot__name">
        <Mark />
        <span>Valance</span>
      </p>
      {MENUS.map(({ label, entries }) => (
        <nav key={label} aria-label={label}>
          <h3>{label}</h3>
          <ul>
            {entries.map((one) => (
              <li key={one.label}>
                <Go link={one} />
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
    <p className="foot__small">
      An invented railway, drawn as a study of{" "}
      <a href="https://terminal-industries.com" target="_blank" rel="noreferrer">
        terminal-industries.com
      </a>{" "}
      by REJOUICE. Nothing here is for sale and nothing you type is sent.
    </p>
  </footer>
);
