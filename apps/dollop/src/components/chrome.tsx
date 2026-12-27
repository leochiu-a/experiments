import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { HOME, PEAKS } from "@/lib/copy";
import { motionOn } from "@/lib/motion";
import { Mark } from "./type";

export const PAGES = [HOME, ...PEAKS];
type Path = (typeof PAGES)[number]["path"];

/** A link to another mountain. The page fades first; engine/tour.ts then flies there. */
export function Go({
  to,
  className,
  children,
  onGo,
}: {
  to: Path;
  className?: string;
  children: React.ReactNode;
  onGo?: () => void;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <Link
      to={to}
      className={className}
      onClick={(event) => {
        onGo?.();
        const root = document.documentElement;
        const plain = !event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0;
        if (!plain || to === pathname || !motionOn() || root.dataset.world !== "on") return;
        event.preventDefault();
        if ("leaving" in root.dataset) return;
        root.dataset.leaving = "";
        setTimeout(() => void navigate({ to }), 400);
      }}
    >
      {children}
    </Link>
  );
}

/** Lunch is hot for forty minutes from the moment the page is opened. */
function Cold() {
  const [left, setLeft] = useState(40 * 60);
  useEffect(() => {
    const start = performance.now();
    const tick = setInterval(
      () => setLeft(Math.max(0, 2400 - Math.floor((performance.now() - start) / 1000))),
      1000,
    );
    return () => clearInterval(tick);
  }, []);
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <span className="cold">
      <span className="cold__word">{left ? "Cold in" : "It is"}</span> <b>{left ? clock : "cold"}</b>
    </span>
  );
}

/** Whether the page has left its first position. */
function useOver() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const look = () => setOver(scrollY > 80);
    look();
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);
  return over;
}

export function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const over = useOver();
  const panel = useRef<HTMLDialogElement>(null);
  const here = PAGES.find(({ path }) => path === pathname);

  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const by = scrollY - last;
      if (Math.abs(by) < 6 && scrollY > 40) return;
      last = scrollY;
      setAway(by > 0 && scrollY > 80);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (open) panel.current?.showModal();
    else panel.current?.close();
    document.documentElement.toggleAttribute("data-menu", open);
  }, [open]);

  return (
    <>
      <header className="head" data-away={away ? "" : undefined} data-over={over ? "" : undefined}>
        <nav className="head__nav" aria-label="Mountains" data-chrome="">
          {PAGES.map(({ path, name }) => (
            <Go key={path} to={path}>
              {name}
            </Go>
          ))}
        </nav>
        <p className="head__here" data-chrome="">
          {here?.name ?? "Off the plate"}
        </p>
        <div className="head__right" data-chrome="">
          <Cold />
          <button type="button" className="head__menu" aria-haspopup="dialog" onClick={() => setOpen(true)}>
            Menu
            <i aria-hidden="true" />
          </button>
        </div>
      </header>
      <dialog
        ref={panel}
        className="menu"
        aria-label="Menu"
        onClose={() => setOpen(false)}
        data-lenis-prevent=""
      >
        <button type="button" className="menu__close" onClick={() => setOpen(false)}>
          Close
          <i aria-hidden="true" />
        </button>
        <ul>
          {PAGES.map(({ path, name }, i) => (
            <li key={path} style={{ "--i": i } as React.CSSProperties}>
              <Go to={path} onGo={() => setOpen(false)}>
                <span className="menu__dot" aria-hidden="true" />
                {name}
              </Go>
            </li>
          ))}
        </ul>
        <p className="menu__note">
          The Dollop Alpine Club is made up, and so are its mountains. Every picture was drawn by a computer;
          no lunch was harmed.
        </p>
      </dialog>
    </>
  );
}

/** The names on the line that one passes on the way from one mountain to the next. */
export const Way = () => (
  <div className="way" aria-hidden="true">
    {PAGES.map(({ path, name }) => (
      <span key={path} data-way="">
        {name}
      </span>
    ))}
  </div>
);

export const Cover = () => (
  <div className="cover" aria-hidden="true">
    <Mark />
    <span className="cover__line" data-progress="" />
  </div>
);

export function Corner() {
  const over = useOver();
  const [on, setOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const toggle = async () => {
    if (on) {
      stop.current?.();
      stop.current = null;
    } else {
      const { simmer } = await import("@/engine/sound");
      stop.current = simmer();
    }
    setOn(!on);
  };
  return (
    <div className="corner" data-chrome="">
      <a className="corner__up" href="#top" hidden={!over}>
        <span className="unseen">Back to the top</span>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M6 10V2M3 5l3-3 3 3" />
        </svg>
      </a>
      <button type="button" aria-pressed={on} onClick={() => void toggle()}>
        <span className="unseen">Sound of simmering</span>
        <svg viewBox="0 0 24 12" aria-hidden="true">
          <path d="M-8 6q2-4 4 0t4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0" />
          <path d="M3 6h18" />
        </svg>
      </button>
    </div>
  );
}

export const Ring = () => <span className="ring" data-ring="" aria-hidden="true" />;
